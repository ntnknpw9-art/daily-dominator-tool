-- Bind task completions to a task owned by the authenticated caller.
DROP POLICY IF EXISTS "Users can create their own completions" ON public.task_completions;
CREATE POLICY "Users can create their own completions"
  ON public.task_completions FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update their own completions" ON public.task_completions;
CREATE POLICY "Users can update their own completions"
  ON public.task_completions FOR UPDATE TO authenticated
  USING (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.user_id = (select auth.uid())
    )
  );

-- Friend requests are pending, respect blocks, and have immutable participants.
CREATE OR REPLACE FUNCTION public.enforce_friendship_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS DISTINCT FROM OLD.receiver_id OR OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'Only the receiver can respond to a pending request';
  END IF;
  IF NEW.sender_id IS DISTINCT FROM OLD.sender_id OR NEW.receiver_id IS DISTINCT FROM OLD.receiver_id THEN
    RAISE EXCEPTION 'Friendship participants cannot be changed';
  END IF;
  IF NEW.status NOT IN ('accepted', 'declined') THEN
    RAISE EXCEPTION 'Invalid friendship response';
  END IF;
  IF public.is_blocked_with(NEW.sender_id) THEN
    RAISE EXCEPTION 'Blocked users cannot become friends';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_friendship_update_trg ON public.friendships;
CREATE TRIGGER enforce_friendship_update_trg
BEFORE UPDATE ON public.friendships
FOR EACH ROW EXECUTE FUNCTION public.enforce_friendship_update();

DROP POLICY IF EXISTS "Users can send friend requests" ON public.friendships;
CREATE POLICY "Users can send friend requests"
  ON public.friendships FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = (select auth.uid())
    AND receiver_id <> (select auth.uid())
    AND status = 'pending'
    AND NOT public.is_blocked_with(receiver_id)
  );

DROP POLICY IF EXISTS "Users can accept/update friendships they received" ON public.friendships;
CREATE POLICY "Users can accept/update friendships they received"
  ON public.friendships FOR UPDATE TO authenticated
  USING (receiver_id = (select auth.uid()) AND status = 'pending')
  WITH CHECK (receiver_id = (select auth.uid()) AND status IN ('accepted', 'declined'));

-- Progress is never accepted directly from the client. Starting a challenge is unchanged.
DROP POLICY IF EXISTS "Users can update their own challenges" ON public.challenges;
REVOKE UPDATE ON public.challenges FROM authenticated;
DROP POLICY IF EXISTS "Users can create their own challenges" ON public.challenges;
CREATE POLICY "Users can create their own challenges"
  ON public.challenges FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND progress = 0
    AND challenge_id IN ('perfect5', 'streak7', 'early', 'noskip', '7days_discipline', '30days_beast', 'boss_100pct', 'boss_perfect_week', 'boss_early_bird')
  );

-- Reports must reference accessible content and use fixed, bounded values.
DROP POLICY IF EXISTS "Users can create reports" ON public.photo_reports;
CREATE POLICY "Users can create reports"
  ON public.photo_reports FOR INSERT TO authenticated
  WITH CHECK (
    reporter_id = (select auth.uid())
    AND status = 'pending'
    AND reason IN ('sexual', 'violence', 'harassment', 'spam', 'copyright', 'other')
    AND char_length(reason) BETWEEN 1 AND 100
    AND (details IS NULL OR char_length(details) <= 500)
    AND EXISTS (
      SELECT 1 FROM public.progress_photos pp
      WHERE pp.id = photo_id
        AND pp.is_public = true
        AND NOT public.is_blocked_with(pp.user_id)
    )
  );

DROP POLICY IF EXISTS "Users can create comment reports" ON public.comment_reports;
CREATE POLICY "Users can create comment reports"
  ON public.comment_reports FOR INSERT TO authenticated
  WITH CHECK (
    reporter_id = (select auth.uid())
    AND status = 'pending'
    AND reason IN ('sexual', 'violence', 'harassment', 'spam', 'copyright', 'other')
    AND char_length(reason) BETWEEN 1 AND 100
    AND (details IS NULL OR char_length(details) <= 500)
    AND EXISTS (
      SELECT 1
      FROM public.photo_comments pc
      JOIN public.progress_photos pp ON pp.id = pc.photo_id
      WHERE pc.id = comment_id
        AND pp.is_public = true
        AND NOT public.is_blocked_with(pc.user_id)
        AND NOT public.is_blocked_with(pp.user_id)
    )
  );

-- Photo rows must point into the same user's storage folder.
DROP POLICY IF EXISTS "Users can insert their own photos" ON public.progress_photos;
CREATE POLICY "Users can insert their own photos"
  ON public.progress_photos FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND image_url LIKE '%/progress-photos/' || (select auth.uid())::text || '/%'
  );

DROP POLICY IF EXISTS "Users can update their own photos" ON public.progress_photos;
CREATE POLICY "Users can update their own photos"
  ON public.progress_photos FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND image_url LIKE '%/progress-photos/' || (select auth.uid())::text || '/%'
  );

-- Server-authoritative stats sync. Existing integrity triggers recompute every
-- privileged field from completion rows; callers cannot supply XP or streaks.
CREATE OR REPLACE FUNCTION public.sync_my_stats(_sync_season boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today_il date := (now() AT TIME ZONE 'Asia/Jerusalem')::date;
  year_start date;
  season_no integer;
  season_from date;
  season_until date;
  s_xp integer;
  s_level integer;
  s_streak integer;
  s_longest integer;
  s_total integer;
  computed_league text;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.user_stats (
    user_id, xp, level, current_streak, longest_streak, total_tasks_completed
  ) VALUES (uid, 0, 1, 0, 0, 0)
  ON CONFLICT (user_id) DO UPDATE SET updated_at = now();

  SELECT xp, level, current_streak, longest_streak, total_tasks_completed
  INTO s_xp, s_level, s_streak, s_longest, s_total
  FROM public.user_stats WHERE user_id = uid;

  IF _sync_season THEN
    year_start := make_date(EXTRACT(year FROM today_il)::integer, 1, 1);
    season_no := floor((today_il - year_start) / 30.0)::integer + 1;
    season_from := year_start + ((season_no - 1) * 30);
    season_until := season_from + 30;
    computed_league := CASE
      WHEN s_xp >= 7000 THEN 'diamond'
      WHEN s_xp >= 3500 THEN 'platinum'
      WHEN s_xp >= 1500 THEN 'gold'
      WHEN s_xp >= 500 THEN 'silver'
      ELSE 'bronze'
    END;

    INSERT INTO public.user_seasons (
      user_id, season_number, league, season_xp, season_start, season_end
    ) VALUES (uid, season_no, computed_league, s_xp, season_from, season_until)
    ON CONFLICT (user_id, season_number) DO UPDATE
      SET season_xp = EXCLUDED.season_xp, league = EXCLUDED.league;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'stats', jsonb_build_object(
      'xp', s_xp,
      'level', s_level,
      'current_streak', s_streak,
      'longest_streak', s_longest,
      'total_tasks_completed', s_total
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_my_stats(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_my_stats(boolean) TO authenticated;

-- Keep season league calculation consistent with the displayed tiers.
CREATE OR REPLACE FUNCTION public.enforce_user_seasons_integrity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  real_xp INT;
  computed_league TEXT;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS DISTINCT FROM NEW.user_id THEN
    RAISE EXCEPTION 'Not allowed to modify another user''s season';
  END IF;
  SELECT COALESCE(xp, 0) INTO real_xp FROM public.user_stats WHERE user_id = NEW.user_id;
  computed_league := CASE
    WHEN real_xp >= 7000 THEN 'diamond'
    WHEN real_xp >= 3500 THEN 'platinum'
    WHEN real_xp >= 1500 THEN 'gold'
    WHEN real_xp >= 500 THEN 'silver'
    ELSE 'bronze'
  END;
  NEW.season_xp := real_xp;
  NEW.league := computed_league;
  NEW.user_id := OLD.user_id;
  NEW.season_number := OLD.season_number;
  NEW.season_start := OLD.season_start;
  NEW.season_end := OLD.season_end;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enforce_user_seasons_integrity() FROM PUBLIC, anon, authenticated;
