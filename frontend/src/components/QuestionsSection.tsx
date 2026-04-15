import React, { useState, useEffect } from 'react';
import { apiClient } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { LessonQuestion } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { Search, Send, MessageCircle, Pencil, Trash2, X, Check } from 'lucide-react';

interface QuestionsSectionProps {
  lessonId: number;
}

export function QuestionsSection({ lessonId }: QuestionsSectionProps) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<LessonQuestion[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState('');
  
  // Edit State
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [editQuestionText, setEditQuestionText] = useState('');
  const [editingAnswerId, setEditingAnswerId] = useState<number | null>(null);
  const [editAnswerText, setEditAnswerText] = useState('');

  useEffect(() => {
    loadQuestions();
  }, [lessonId]);

  const loadQuestions = async () => {
    try {
      const { questions } = await apiClient.getLessonQuestions(lessonId);
      setQuestions(questions);
    } catch (err) {
      console.error(err);
    }
  };

  // Edit/Delete Handlers
  const handleEditQuestion = (q: LessonQuestion) => {
    setEditingQuestionId(q.id);
    setEditQuestionText(q.question);
    setEditingAnswerId(null);
  };

  const handleSaveQuestion = async (id: number) => {
    if (!editQuestionText.trim()) return;
    try {
      await apiClient.updateLessonQuestion(id, editQuestionText);
      toast.success('Question updated');
      setEditingQuestionId(null);
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update');
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await apiClient.deleteLessonQuestion(id);
      toast.success('Question deleted');
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const handleEditAnswer = (q: LessonQuestion) => {
    setEditingAnswerId(q.id);
    setEditAnswerText(q.answer || '');
    setEditingQuestionId(null);
  };

  const handleSaveAnswer = async (id: number) => {
    if (!editAnswerText.trim()) return;
    try {
      await apiClient.updateAnswer(id, editAnswerText);
      toast.success('Answer updated');
      setEditingAnswerId(null);
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update answer');
    }
  };

  const handleDeleteAnswer = async (id: number) => {
    if (!confirm('Are you sure you want to delete this answer?')) return;
    try {
      await apiClient.deleteAnswer(id);
      toast.success('Answer deleted');
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete answer');
    }
  };

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNewQuestion(val);
    
    if (val.length > 2) {
      try {
        const { suggestions } = await apiClient.searchLessonQuestions(lessonId, val);
        setSuggestions(suggestions);
        setShowSuggestions(true);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSubmitQuestion = async () => {
    if (!newQuestion.trim()) return;
    try {
      await apiClient.postLessonQuestion(lessonId, newQuestion);
      toast.success('Question submitted successfully');
      setNewQuestion('');
      setShowSuggestions(false);
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit question');
    }
  };

  const handleSubmitAnswer = async (questionId: number) => {
    if (!answerText.trim()) return;
    try {
      await apiClient.answerQuestion(questionId, answerText);
      toast.success('Answer submitted successfully');
      setAnsweringId(null);
      setAnswerText('');
      loadQuestions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit answer');
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Questions & Discussion
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Ask Question Section */}
        <div className="mb-8 relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
                <Input
                  value={newQuestion}
                  onChange={handleSearch}
                  placeholder="Ask a question..."
                  className="pr-9"
                  onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
            </div>
            <Button onClick={handleSubmitQuestion}>
                <Send className="h-4 w-4 mr-2" />
                Ask
            </Button>
          </div>
          
          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
              <div className="p-2 text-xs text-gray-500 font-semibold bg-gray-50">Similar Questions</div>
              {suggestions.map((s) => (
                <div 
                    key={s.question_id} 
                    className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-0"
                    onClick={() => {
                        toast.info("This question is already answered below.");
                    }}
                >
                  <div className="flex justify-between">
                    <p className="text-sm font-medium text-gray-800">{s.question}</p>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-1">{s.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {questions.map((q) => (
            <div key={q.id} className="border rounded-lg p-4 bg-gray-50/50">
              {/* Question Header */}
              <div className="flex justify-between items-start mb-2">
                <div className="w-full">
                    {editingQuestionId === q.id ? (
                        <div className="mb-2">
                            <Input 
                                value={editQuestionText}
                                onChange={(e) => setEditQuestionText(e.target.value)}
                                className="mb-2"
                            />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleSaveQuestion(q.id)}><Check className="h-4 w-4 mr-1" /> Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingQuestionId(null)}><X className="h-4 w-4 mr-1" /> Cancel</Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex justify-between items-start">
                                 <h4 className="font-medium text-gray-900">{q.question}</h4>
                                 <div className="flex items-center gap-2">
                                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        q.status === 'answered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                     }`}>
                                        {q.status === 'answered' ? 'Answered' : 'Pending'}
                                     </span>
                                     {/* Edit/Delete Question Actions */}
                                     {(user?.role === 'admin' || user?.id === q.student_id) && (
                                        <div className="flex gap-1 ml-2">
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditQuestion(q)}>
                                                <Pencil className="h-3 w-3 text-gray-500" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteQuestion(q.id)}>
                                                <Trash2 className="h-3 w-3 text-red-500" />
                                            </Button>
                                        </div>
                                     )}
                                 </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Asked by {q.student_name || 'Student'} • {formatDistanceToNow(new Date(q.created_at))} ago
                            </p>
                        </>
                    )}
                </div>
              </div>

              {/* Answer Section */}
              {q.status === 'answered' && q.answer && (
                <div className="mt-3 pl-4 border-l-2 border-green-500 bg-green-50/30 p-3 rounded-r-md">
                    {editingAnswerId === q.id ? (
                        <div>
                             <Textarea 
                                value={editAnswerText}
                                onChange={(e) => setEditAnswerText(e.target.value)}
                                className="mb-2 bg-white"
                             />
                             <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleSaveAnswer(q.id)}><Check className="h-4 w-4 mr-1" /> Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingAnswerId(null)}><X className="h-4 w-4 mr-1" /> Cancel</Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex justify-between items-start">
                                <p className="text-sm text-gray-800">{q.answer}</p>
                                {/* Edit/Delete Answer Actions */}
                                {(user?.role === 'admin' || user?.id === q.answer_instructor_id) && (
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditAnswer(q)}>
                                            <Pencil className="h-3 w-3 text-gray-500" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteAnswer(q.id)}>
                                            <Trash2 className="h-3 w-3 text-red-500" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                                Answered by {q.instructor_name || 'Instructor'} • {q.answered_at ? formatDistanceToNow(new Date(q.answered_at)) : ''} ago
                            </p>
                        </>
                    )}
                </div>
              )}

              {/* Instructor Answer Form */}
              {(user?.role === 'instructor' || user?.role === 'admin') && q.status === 'pending' && (
                <div className="mt-4">
                    {answeringId === q.id ? (
                        <div className="space-y-2">
                            <Textarea 
                                value={answerText} 
                                onChange={(e) => setAnswerText(e.target.value)} 
                                placeholder="Write your answer..."
                                className="min-h-[100px]"
                            />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleSubmitAnswer(q.id)}>Submit Answer</Button>
                                <Button size="sm" variant="ghost" onClick={() => setAnsweringId(null)}>Cancel</Button>
                            </div>
                        </div>
                    ) : (
                        <Button variant="outline" size="sm" onClick={() => { setAnsweringId(q.id); setAnswerText(''); }}>
                            Answer Question
                        </Button>
                    )}
                </div>
              )}
            </div>
          ))}
          
          {questions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
                No questions yet. Be the first to ask!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
