import React, { useEffect, useState } from 'react';
import { apiClient } from '../utils/api';
import { LessonQuestion } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { MessageCircle, CheckCircle, Clock } from 'lucide-react';

export function AdminQuestionsTab() {
  const [questions, setQuestions] = useState<LessonQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [answeringQuestion, setAnsweringQuestion] = useState<LessonQuestion | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'answered'>('all');

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const { questions } = await apiClient.getAdminQuestions();
      setQuestions(questions);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAnswerDialog = (question: LessonQuestion) => {
    setAnsweringQuestion(question);
    setAnswerText('');
  };

  const handleSubmitAnswer = async () => {
    if (!answeringQuestion || !answerText.trim()) return;

    try {
      await apiClient.answerQuestion(answeringQuestion.id, answerText);
      toast.success('Answer submitted successfully');
      setAnsweringQuestion(null);
      setAnswerText('');
      loadQuestions(); // Refresh list
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit answer');
    }
  };

  const filteredQuestions = questions.filter(q => {
    if (filter === 'all') return true;
    return q.status === filter;
  });

  const pendingCount = questions.filter(q => q.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{questions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Answered</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{questions.length - pendingCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>All Questions</CardTitle>
            <CardDescription>Manage questions across the entire platform</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
                variant={filter === 'all' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setFilter('all')}
            >
                All
            </Button>
            <Button 
                variant={filter === 'pending' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setFilter('pending')}
            >
                Pending
            </Button>
            <Button 
                variant={filter === 'answered' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setFilter('answered')}
            >
                Answered
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No questions found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead className="w-[300px]">Question</TableHead>
                  <TableHead>Course / Lesson</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuestions.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{q.student_name || 'Unknown'}</TableCell>
                    <TableCell>
                      <div className="max-w-[300px] truncate" title={q.question}>
                        {q.question}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{q.course_title}</div>
                      <div className="text-xs text-gray-500">{q.lesson_title}</div>
                    </TableCell>
                    <TableCell>{q.instructor_name}</TableCell>
                    <TableCell>
                      <Badge variant={q.status === 'answered' ? 'default' : 'secondary'} className={q.status === 'answered' ? 'bg-green-100 text-green-800 hover:bg-green-100' : 'bg-orange-100 text-orange-800 hover:bg-orange-100'}>
                        {q.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {q.status === 'pending' ? (
                        <Button size="sm" onClick={() => handleOpenAnswerDialog(q)}>
                          Answer
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" disabled>
                          Answered
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Answer Modal */}
      <Dialog open={!!answeringQuestion} onOpenChange={(open) => !open && setAnsweringQuestion(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Answer Question</DialogTitle>
          </DialogHeader>
          
          {answeringQuestion && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-sm font-semibold text-gray-700 mb-1">Question from {answeringQuestion.student_name}:</p>
                <p className="text-gray-900">{answeringQuestion.question}</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Answer</label>
                <Textarea 
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Write your answer here..."
                  rows={5}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setAnsweringQuestion(null)}>Cancel</Button>
            <Button onClick={handleSubmitAnswer}>Submit Answer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
