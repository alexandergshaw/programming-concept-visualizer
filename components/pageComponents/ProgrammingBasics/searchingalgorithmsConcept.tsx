import React from 'react';
import ConceptWrapper from '@/components/common/ConceptWrapper';
import TableOfContents from '@/components/common/TableOfContents';
import Section from '@/components/common/Section';
import CalloutBox from '@/components/common/CalloutBox';
import CodeSnippet from '@/components/common/CodeSnippet';

export default function SearchingAlgorithmsConcept() {
  const codeExample = `function binarySearch(arr: number[], target: number, low: number, high: number): number {
  if (low > high) return -1;

  const mid = Math.floor((low + high) / 2);

  if (arr[mid] === target) return mid;
  if (arr[mid] > target) return binarySearch(arr, target, low, mid - 1);

  return binarySearch(arr, target, mid + 1, high);
}`;

  return (
    <ConceptWrapper
      title="Searching Algorithms"
      description="Exploring fundamental techniques to locate data within structured collections like arrays, lists, and trees."
    >
      <TableOfContents>
        <Section title="The Big Idea">
          <CalloutBox title="Search Efficiency" type="info">
            Searching is the process of retrieving information stored within some data structure.
            The efficiency of your search depends heavily on the structure: linear structures
            like arrays often require linear time, while sorted structures or trees
            can leverage logarithmic time via divide-and-conquer strategies.
          </CalloutBox>
        </Section>

        <Section title="Linear vs. Binary Search">
          <p style={{ color: 'var(--ink)' }}>
            Linear Search iterates through every element, resulting in <strong>O(n)</strong> complexity.
            Binary Search, applicable only on sorted lists, splits the search space in half
            repeatedly, achieving <strong>O(log n)</strong> complexity.
          </p>
        </Section>

        <Section title="Code Walkthrough">
          <p style={{ color: 'var(--ink)' }}>
            Here is a standard implementation of Binary Search using recursion, which is
            common in tree-based searching algorithms:
          </p>
          <CodeSnippet lines={codeExample.split('\n').map((code) => ({ code }))} />
        </Section>

        <Section title="Common Mistakes">
          <ul style={{ color: 'var(--danger)' }}>
            <li>Attempting binary search on an unsorted array.</li>
            <li>Off-by-one errors in index calculation (midpoint).</li>
            <li>Failing to define a base case in recursive searching, leading to stack overflow.</li>
            <li>Ignoring the time cost of sorting prior to a search operation.</li>
          </ul>
        </Section>
      </TableOfContents>
    </ConceptWrapper>
  );
}
