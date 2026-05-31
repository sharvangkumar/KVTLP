import React, { useState } from 'react';
import {
  Container, Typography, Box, Button, CircularProgress, Alert,
  Card, CardContent, CardActions, Grid, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Chip, Accordion, AccordionSummary, AccordionDetails,
  RadioGroup, FormControlLabel, Radio, FormControl, FormLabel,
} from '@mui/material';
import { Add as AddIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import {
  useAllQuizzes, useCreateQuiz, useDeleteQuiz,
  useQuestionsByQuiz, useCreateQuestion, useDeleteQuestion, useSubmitQuiz, useSubmissionsByStudent,
} from '@hooks/useQuizzes';
import { usePrograms } from '@hooks/usePrograms';
import { useAuth } from '@context/AuthContext';
import { UserRole, Quiz, Question } from '@types/index';

const emptyQuiz = { programId: 0, title: '', totalMarks: 0 };
const emptyQuestion = { quizId: 0, questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A' };

const QuizCard: React.FC<{ quiz: Quiz; canManage: boolean; userId: number }> = ({ quiz, canManage, userId }) => {
  const { data: questions = [] } = useQuestionsByQuiz(quiz.id);
  const { data: submissions = [] } = useSubmissionsByStudent(userId);
  const createQuestion = useCreateQuestion();
  const deleteQuestion = useDeleteQuestion();
  const submitQuiz = useSubmitQuiz();
  const deleteQuiz = useDeleteQuiz();

  const [qDialog, setQDialog] = useState(false);
  const [qForm, setQForm] = useState({ ...emptyQuestion, quizId: quiz.id });
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const alreadySubmitted = submissions.some(s => s.quizId === quiz.id);

  const handleAddQuestion = async () => {
    await createQuestion.mutateAsync({ ...qForm, quizId: quiz.id });
    setQDialog(false);
    setQForm({ ...emptyQuestion, quizId: quiz.id });
  };

  const handleSubmit = async () => {
    const correct = questions.filter(q => answers[q.id] === q.correctAnswer).length;
    const score = Math.round((correct / questions.length) * quiz.totalMarks);
    await submitQuiz.mutateAsync({ quizId: quiz.id, studentId: userId, score });
    setSubmitted(true);
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" fontWeight={600}>{quiz.title}</Typography>
          <Chip label={`${quiz.totalMarks} marks`} size="small" color="primary" />
        </Box>
        <Typography variant="caption" color="text.secondary">{questions.length} questions</Typography>

        {questions.map((q: Question, i) => (
          <Accordion key={q.id} sx={{ mt: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body2">Q{i + 1}. {q.questionText}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {canManage ? (
                <Box>
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <Typography key={opt} variant="body2">
                      {opt}. {q[`option${opt}` as keyof Question] as string}
                      {q.correctAnswer === opt && <Chip label="Correct" color="success" size="small" sx={{ ml: 1 }} />}
                    </Typography>
                  ))}
                  <Button size="small" color="error" sx={{ mt: 1 }} onClick={() => deleteQuestion.mutate(q.id)}>
                    Remove
                  </Button>
                </Box>
              ) : (
                <FormControl>
                  <FormLabel>{q.questionText}</FormLabel>
                  <RadioGroup value={answers[q.id] ?? ''} onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}>
                    {['A', 'B', 'C', 'D'].map(opt => (
                      <FormControlLabel key={opt} value={opt} control={<Radio />}
                        label={`${opt}. ${q[`option${opt}` as keyof Question] as string}`}
                        disabled={alreadySubmitted || submitted}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </CardContent>
      <CardActions>
        {canManage && (
          <>
            <Button size="small" startIcon={<AddIcon />} onClick={() => setQDialog(true)}>Add Question</Button>
            <Button size="small" color="error" onClick={() => deleteQuiz.mutate(quiz.id)} sx={{ ml: 'auto' }}>Delete Quiz</Button>
          </>
        )}
        {!canManage && questions.length > 0 && (
          alreadySubmitted || submitted ? (
            <Chip label="Submitted" color="success" />
          ) : (
            <Button size="small" variant="contained" onClick={handleSubmit} disabled={submitQuiz.isPending}>
              Submit
            </Button>
          )
        )}
      </CardActions>

      <Dialog open={qDialog} onClose={() => setQDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Question</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Question" multiline rows={2} value={qForm.questionText} onChange={e => setQForm(f => ({ ...f, questionText: e.target.value }))} />
            {['A', 'B', 'C', 'D'].map(opt => (
              <TextField key={opt} label={`Option ${opt}`} value={qForm[`option${opt}` as keyof typeof qForm] as string}
                onChange={e => setQForm(f => ({ ...f, [`option${opt}`]: e.target.value }))} />
            ))}
            <TextField select label="Correct Answer" value={qForm.correctAnswer} SelectProps={{ native: true }}
              onChange={e => setQForm(f => ({ ...f, correctAnswer: e.target.value }))}>
              {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddQuestion} disabled={createQuestion.isPending}>Add</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

const QuizzesPage: React.FC = () => {
  const { user } = useAuth();
  const { data: quizzes = [], isLoading, error } = useAllQuizzes();
  const { data: programs = [] } = usePrograms();
  const createQuiz = useCreateQuiz();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyQuiz);

  const canManage = user?.role === UserRole.ROLE_TEACHER || user?.role === UserRole.ROLE_ADMIN;

  const handleCreate = async () => {
    await createQuiz.mutateAsync(form);
    setDialogOpen(false);
    setForm(emptyQuiz);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Quizzes</Typography>
        {canManage && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            New Quiz
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load quizzes.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : quizzes.length === 0 ? (
        <Card><CardContent><Typography color="text.secondary" textAlign="center">No quizzes available.</Typography></CardContent></Card>
      ) : (
        <Grid container spacing={3}>
          {quizzes.map((q: Quiz) => (
            <Grid item xs={12} md={6} key={q.id}>
              <QuizCard quiz={q} canManage={canManage} userId={user?.id ?? 0} />
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Quiz</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              select label="Program" value={form.programId} SelectProps={{ native: true }}
              onChange={e => setForm(f => ({ ...f, programId: Number(e.target.value) }))}
            >
              <option value={0}>Select a program</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </TextField>
            <TextField label="Quiz Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Total Marks" type="number" value={form.totalMarks} onChange={e => setForm(f => ({ ...f, totalMarks: Number(e.target.value) }))} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={createQuiz.isPending}>
            {createQuiz.isPending ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuizzesPage;
