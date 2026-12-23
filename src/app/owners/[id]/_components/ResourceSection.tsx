'use client';

import { useState } from 'react';
import { EmptyText } from '@/components/ui/StatusMessage';
import type { Resource } from '@/lib/types/merchant';
import { AvailableTimesModal } from './AvailableTimesModal';
import { ResourceCard } from './ResourceCard';

/** 서버에서 받아온 예약 대상 목록 + 예약 모달. 목록 자체는 서버에서 렌더되고,
 *  모달을 여닫는 상태만 클라이언트에 남는다. */
export function ResourceSection({ resources }: { resources: Resource[] }) {
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  if (resources.length === 0) {
    return <EmptyText className="py-16">등록된 항목이 없습니다.</EmptyText>;
  }

  return (
    <>
      <div className="space-y-4">
        {resources.map((resource) => (
          <ResourceCard key={resource.id} resource={resource} onBook={setSelectedResource} />
        ))}
      </div>

      {selectedResource && (
        <AvailableTimesModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
        />
      )}
    </>
  );
}
