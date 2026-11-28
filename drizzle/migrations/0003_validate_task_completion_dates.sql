CREATE OR REPLACE FUNCTION public.is_valid_task_completion_date(_task_id uuid, _completion_date text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_date date;
  v_hebrew_day text;
BEGIN
  IF _task_id IS NULL OR _completion_date IS NULL OR _completion_date !~ '^\d{4}-\d{2}-\d{2}$' THEN
    RETURN false;
  END IF;

  BEGIN
    v_date := _completion_date::date;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;

  IF v_date > (now() AT TIME ZONE 'Asia/Jerusalem')::date THEN
    RETURN false;
  END IF;

  v_hebrew_day := CASE EXTRACT(ISODOW FROM v_date)::integer
    WHEN 1 THEN 'שני'
    WHEN 2 THEN 'שלישי'
    WHEN 3 THEN 'רביעי'
    WHEN 4 THEN 'חמישי'
    WHEN 5 THEN 'שישי'
    WHEN 6 THEN 'שבת'
    WHEN 7 THEN 'ראשון'
  END;

  RETURN EXISTS (
    SELECT 1
    FROM public.tasks t
    WHERE t.id = _task_id
      AND t.user_id = (SELECT auth.uid())
      AND v_date BETWEEN t.start_date::date AND t.end_date::date
      AND t.days @> ARRAY[v_hebrew_day]::text[]
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_valid_task_completion_date(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_valid_task_completion_date(uuid, text) TO authenticated, service_role;

DROP POLICY IF EXISTS "Users can create their own completions" ON public.task_completions;
CREATE POLICY "Users can create their own completions"
ON public.task_completions
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND public.is_valid_task_completion_date(task_id, completion_date)
);

DROP POLICY IF EXISTS "Users can update their own completions" ON public.task_completions;
CREATE POLICY "Users can update their own completions"
ON public.task_completions
FOR UPDATE
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND public.is_valid_task_completion_date(task_id, completion_date)
)
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND public.is_valid_task_completion_date(task_id, completion_date)
);