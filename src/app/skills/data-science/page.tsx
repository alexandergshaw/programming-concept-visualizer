import Lab from '@/components/pageComponents/Lab';
import { Suspense } from 'react';
import Loader from '@/components/common/Loader';

export default function Page() {
  return (
    <Suspense fallback={<Loader/>}>
      <Lab topic="data-science" />
    </Suspense>
  );
}
