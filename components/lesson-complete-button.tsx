'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { markLessonComplete } from '@/lib/actions/lessons';

interface LessonCompleteButtonProps {
  lessonId: string;
  isCompleted?: boolean;
}

export function LessonCompleteButton({ lessonId, isCompleted: initialIsCompleted = false }: LessonCompleteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [isCompleted, setIsCompleted] = useState(initialIsCompleted);

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        const result = await markLessonComplete(formData);

        if (result.success) {
          setIsCompleted(true);

          // Show toast notification (you can integrate your toast system here)
          if (result.idempotent) {
            console.log('✅ Lesson already completed (idempotent operation)');
          } else {
            console.log('✅ Lesson marked as complete');
          }
        } else if (result.error) {
          console.error('❌ Error:', result.error);
          alert(result.error);
        }
      } catch (error) {
        console.error('❌ Unexpected error:', error);
        alert('An unexpected error occurred. Please try again.');
      }
    });
  }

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
          <form action={handleSubmit}>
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
                  Marking as Complete...
                </>
              ) : (
                'Mark as Complete'
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
