'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { markLessonCompleteForm } from '@/lib/actions/lessons';

interface LessonCompleteButtonProps {
  lessonId: string;
  isCompleted?: boolean;
}

export function LessonCompleteButton({ lessonId, isCompleted: initialIsCompleted = false }: LessonCompleteButtonProps) {
  const [isCompleted, setIsCompleted] = useState(initialIsCompleted);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append('lessonId', lessonId);

    startTransition(async () => {
      const result = await markLessonCompleteForm(formData);

      if ('success' in result) {
        setIsCompleted(true);
      } else if ('error' in result) {
        setError(result.error);
      }
    });
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-green-600">Lesson Completed</span>
            </>
          ) : (
            'Mark Lesson as Complete'
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isCompleted ? (
          <p className="text-sm text-gray-600">
            Great job! You've completed this lesson.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <input type="hidden" name="lessonId" value={lessonId} />
            <Button
              type="submit"
              disabled={isPending || isCompleted}
              className="w-full sm:w-auto"
              size="lg"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Marking...
                </>
              ) : (
                'Mark as Complete'
              )}
            </Button>
            {error && (
              <p className="text-sm text-red-600 mt-2">{error}</p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
