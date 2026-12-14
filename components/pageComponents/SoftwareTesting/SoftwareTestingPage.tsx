'use client';

import notes from '@/components/instruction/software-testing';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PageWrapper from '../../common/PageWrapper';
import UserAcceptanceTestingConcept from './userAcceptanceTesting/UserAcceptanceTestingConcept';
import OperationTestingConcept from './operationTesting/OperationTestingConcept';
import { softwareTestingNavItems as navItems } from '../navItems';

export default function SoftwareTestingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedConcept, setSelectedConcept] = useState<string | null>(searchParams.get('concept'));


  useEffect(() => {
    const conceptFromUrl = searchParams.get('concept');
    setSelectedConcept(conceptFromUrl);
  }, [searchParams]);

  const renderContent = (concept: string | null) => {
    if (!concept) return null;

    switch (concept.toLowerCase()) {
      case 'user-acceptance-testing':
        return <UserAcceptanceTestingConcept/>;
      case 'operation-testing':
        return <OperationTestingConcept/>;
      default:
        return null;
    }
  };

  const handleSelect = (value: string) => {
    router.push(`/skills/software-testing?concept=${value}`);
    setSelectedConcept(value);
  };

  return (
    <PageWrapper notes={notes} pageTitle={"Software Testing Topics"} navItems={navItems} defaultOpen={["types of testing"]} handleSelect={handleSelect} activeValue={selectedConcept || undefined}>
      {selectedConcept ? (
        <>
          {renderContent(selectedConcept)}
        </>
      ) : (
        <div className="empty-page-prompt">
          Please select a topic from the sidebar to get started.
        </div>
      )}
    </PageWrapper>
  );
}
