'use client';

import notes from '@/components/instruction/programming-basics';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PageWrapper from '../../common/PageWrapper';
import { LessonComparison } from '../../instruction/LessonPractice';
import CompilersInterpretersConcept from './CompilersInterpretersConcept';
import MemoryConcept from './MemoryConcept';
import HardwareConcept from './HardwareConcept';
import GenericIntroduction from '../../common/GenericIntroduction';
import CodeIcon from '@mui/icons-material/Code';
import MemoryIcon from '@mui/icons-material/Memory';
import ComputerIcon from '@mui/icons-material/Computer';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import SubjectIcon from '@mui/icons-material/Subject';
import AutoAwesomeMotionIcon from '@mui/icons-material/AutoAwesomeMotion'; 
import FlowchartDesigner from './FlowchartDesigner';
import BigOConcept from './BigOConcept';
import MembershipOperatorsConcept from './membershipoperatorsConcept';
import BooleanLogicConcept from './booleanlogicConcept';
import NoneTypeConcept from './nonetypeConcept';
import StringMethodsConcept from './stringmethodsConcept';
import LinkedListsConcept from './linkedlistsConcept';
import SearchingAlgorithmsConcept from './searchingalgorithmsConcept';

// Data Structures + Algorithms concepts (general CS topics that live in the
// Python folder but are surfaced here on the intro-to-programming page).
import StackConcept from '../Python/StackConcept';
import QueueConcept from '../Python/QueueConcept';
import TreeConcept from '../Python/TreeConcept';
import AlgorithmAnalysisConcept from '../Python/AlgorithmAnalysisConcept';
import RecursionVisualConcept from '../Python/RecursionVisualConcept';
import SearchingConcept from '../Python/SearchingConcept';
import SortingConcept from '../Python/SortingConcept';
import { programmingBasicsNavItems as navItems } from '../navItems';

export default function ProgrammingBasicsPage() {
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
			case 'memory':
				return <MemoryConcept />;
			case 'compilers-interpreters':
				return <CompilersInterpretersConcept />;
			case 'hardware':
				return <HardwareConcept />;
			case 'introduction-computers-run-programs':
				return (
					<GenericIntroduction
						title="Welcome!"
						paragraphs={[
							"We'll be covering concepts that apply to almost all programming languages! We'll start with the part of programming you'll interact with the most: writing code.",
							"As you progress, we'll peel back the layers and take you further and further \"behind the scenes\" to show you how a computer actually runs your code.",
						]}
						steps={[
							{ icon: <CodeIcon sx={{ fontSize: 48, color: 'var(--info)' }} />, label: 'Your Code' },
							{ icon: <ComputerIcon sx={{ fontSize: 48, color: 'var(--success)' }} />, label: 'Hardware' },
							{ icon: <MemoryIcon sx={{ fontSize: 48, color: 'var(--warning)' }} />, label: 'Memory' },
						]}
						closing="You'll see how your code is translated, how the computer's hardware and memory work together, and how everything comes together to make your programs run. Let's begin our journey from the code you write, all the way down to the circuits inside your computer!"
					/>
				);
			case 'introduction-design-programs':
				return (
					<GenericIntroduction
						title="Designing Programs: From Idea to Code"
						paragraphs={[
							"Before you write code, you need a plan! In this section, you'll learn how programmers design solutions to problems before ever touching a keyboard.",
							"We'll explore three key tools: algorithms, flow charts, and pseudo code. Each helps you move from a rough idea to a clear plan for your program."
						]}
						steps={[
							{
								icon: <AutoAwesomeMotionIcon sx={{ fontSize: 48, color: 'var(--info)' }} />,
								label: 'Algorithm (Step-by-step plan)'
							},
							{
								icon: <AccountTreeIcon sx={{ fontSize: 48, color: 'var(--success)' }} />,
								label: 'Flow Chart (Visual diagram)'
							},
							{
								icon: <SubjectIcon sx={{ fontSize: 48, color: 'var(--warning)' }} />,
								label: 'Pseudo Code (Structured outline)'
							}
						]}
						closing="You'll see how an idea becomes an algorithm, how that algorithm can be visualized with a flow chart, and how pseudo code bridges the gap between your plan and real code. Let's get started designing programs!"
					/>
				);
			case 'flow-charts':
				return <FlowchartDesigner />;
			case 'big-o-notation':
				return <BigOConcept />;
			case 'stacks':
				return <StackConcept />;
			case 'queues':
				return <QueueConcept />;
			case 'trees':
				return <TreeConcept />;
			case 'algorithm-analysis':
				return <AlgorithmAnalysisConcept />;
			case 'recursion-viz':
				return <RecursionVisualConcept />;
			case 'searching':
				return <SearchingConcept />;
			case 'sorting':
				return <SortingConcept />;
			case 'membership-operators':
				return <MembershipOperatorsConcept />;
			case 'boolean-logic':
				return <BooleanLogicConcept />;
			case 'none-type':
				return <NoneTypeConcept />;
			case 'string-methods':
				return <StringMethodsConcept />;
			case 'linked-lists':
				return <LinkedListsConcept />;
			case 'searching-algorithms':
				return <SearchingAlgorithmsConcept />;

			default:
				return null;
		}
	};

	const handleSelect = (value: string) => {
		router.push(`/skills/programming-basics?concept=${value}`);
		setSelectedConcept(value);
	};

	const isLegacy = selectedConcept === 'introduction-design-programs' || selectedConcept === 'flow-charts';
	return (
		<PageWrapper notes={notes}
			pageTitle="Programming Basics"
			navItems={navItems}
			defaultOpen={['how-computers-run-programs', 'how-we-design-programs']}
			handleSelect={handleSelect}
			activeValue={selectedConcept || undefined}
			practice={isLegacy ? { lesson: false } : undefined}
		>
			{selectedConcept ? (
				<>
					{renderContent(selectedConcept)}
					{isLegacy && <LessonComparison topic="programming-basics" concept={selectedConcept} />}
				</>
			) : (
				<div className="empty-page-prompt">
					Please select a topic from the sidebar to get started.
				</div>
			)}
		</PageWrapper>
	);
}
