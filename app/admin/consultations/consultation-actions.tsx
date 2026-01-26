'use client';

import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { RescheduleDialog } from './reschedule-dialog';

interface Consultation {
  id: string;
  topic: string;
  preferredDate: string;
  preferredTime: string;
  durationMinutes: number;
  status: string;
}

interface ConsultationActionsProps {
  consultation: Consultation;
}

export function ConsultationActions({ consultation }: ConsultationActionsProps) {
  const handleConfirm = async () => {
    // TODO: Implement confirm consultation
    console.log('Confirm consultation:', consultation.id);
  };

  const handleCancel = async () => {
    // TODO: Implement cancel consultation
    console.log('Cancel consultation:', consultation.id);
  };

  const handleMarkComplete = async () => {
    // TODO: Implement mark as completed
    console.log('Mark as complete:', consultation.id);
  };

  return (
    <div className="flex flex-col gap-2 ml-4">
      {consultation.status === 'pending' && (
        <>
          <RescheduleDialog consultation={consultation} />
          <Button size="sm" variant="outline" onClick={handleConfirm}>
            Confirm
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        </>
      )}
      {consultation.status === 'confirmed' && (
        <Button size="sm" variant="outline" onClick={handleMarkComplete}>
          Mark Complete
        </Button>
      )}
    </div>
  );
}
