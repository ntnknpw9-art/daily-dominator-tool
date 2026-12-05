-- Run inside a transaction with SET LOCAL ROLE authenticated and the
-- JWT claim configured for a temporary test account. Always ROLLBACK.
-- These assertions exercise the deployed policies, not copies of their logic.
DO $$
DECLARE
  caller uuid := auth.uid();
  opponent uuid := '123e4567-e89b-42d3-a456-426614174000';
  task_id uuid;
  sunday_task uuid;
  yesterday text := ((now() AT TIME ZONE 'Asia/Jerusalem')::date - 1)::text;
BEGIN
  IF caller IS NULL THEN RAISE EXCEPTION 'Temporary authenticated caller required'; END IF;

  -- Initial pending status, no winner, and zero scores must remain usable.
  INSERT INTO public.duels(challenger_id,opponent_id,status)
  VALUES(caller,opponent,'pending');

  -- One assertion for each forged initial outcome field.
  BEGIN
    INSERT INTO public.duels(challenger_id,opponent_id,status)
    VALUES(caller,opponent,'completed');
    RAISE EXCEPTION 'Forged completed status accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.duels(challenger_id,opponent_id,winner_id)
    VALUES(caller,opponent,caller);
    RAISE EXCEPTION 'Forged winner accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.duels(challenger_id,opponent_id,challenger_score)
    VALUES(caller,opponent,999999);
    RAISE EXCEPTION 'Forged challenger score accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.duels(challenger_id,opponent_id,opponent_score)
    VALUES(caller,opponent,999999);
    RAISE EXCEPTION 'Forged opponent score accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  INSERT INTO public.tasks(user_id,name,start_time,end_time,start_date,end_date,category,days)
  VALUES(caller,'security-followup-test','08:00','09:00','2020-01-01','2099-12-31','משמעת',
    ARRAY['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת']) RETURNING id INTO task_id;
  INSERT INTO public.task_completions(user_id,task_id,completion_date,completed)
  VALUES(caller,task_id,yesterday,true);
  BEGIN
    INSERT INTO public.task_completions(user_id,task_id,completion_date,completed)
    VALUES(caller,task_id,((now() AT TIME ZONE 'Asia/Jerusalem')::date + 1)::text,true);
    RAISE EXCEPTION 'Future completion accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.task_completions(user_id,task_id,completion_date,completed)
    VALUES(caller,task_id,'2019-12-31',true);
    RAISE EXCEPTION 'Out-of-range completion accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.task_completions(user_id,task_id,completion_date,completed)
    VALUES(caller,task_id,'2026-02-30',true);
    RAISE EXCEPTION 'Invalid calendar date accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  INSERT INTO public.tasks(user_id,name,start_time,end_time,start_date,end_date,category,days)
  VALUES(caller,'security-followup-sunday','08:00','09:00','2020-01-01','2099-12-31','משמעת',
    ARRAY['ראשון']) RETURNING id INTO sunday_task;
  BEGIN
    INSERT INTO public.task_completions(user_id,task_id,completion_date,completed)
    VALUES(caller,sunday_task,'2026-11-23',true);
    RAISE EXCEPTION 'Unscheduled Monday completion accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$$;