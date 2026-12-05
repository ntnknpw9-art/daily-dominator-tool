ALTER POLICY "Users can create duels" ON public.duels TO authenticated WITH CHECK (
 challenger_id = (SELECT auth.uid())
 AND status = 'pending'
 AND winner_id IS NULL
 AND challenger_score = 0
 AND opponent_score = 0
);
