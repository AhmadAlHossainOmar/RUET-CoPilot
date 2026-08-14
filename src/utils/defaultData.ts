import { CourseMaterial, WeakTopic, ChatMessage } from '../types';

export const INITIAL_MATERIALS: CourseMaterial[] = [
  {
    id: 'mat-1',
    name: 'CSE 3101 - OS Unit 3: Virtual Memory & Paging.pdf',
    courseCode: 'CSE 3101',
    pageCount: 24,
    sizeFormatted: '3.4 MB',
    uploadedAt: '2026-08-10',
    slides: [
      {
        pageNumber: 1,
        text: 'CSE 3101: Operating Systems. Department of Computer Science & Engineering, RUET. Topic: Virtual Memory Management.'
      },
      {
        pageNumber: 5,
        text: 'Slide 5: Demand Paging Concept. Pages are brought into main memory only when demanded during execution. Page Fault occurs when referenced page is not in physical RAM.'
      },
      {
        pageNumber: 8,
        text: 'Slide 8: Page Fault Handling Sequence. 1. Trap to OS. 2. Save registers. 3. Check internal table in PCB. 4. Locate frame on disk. 5. Issue disk I/O. 6. Update page table. 7. Restart instruction.'
      },
      {
        pageNumber: 12,
        text: 'Slide 12: Page Replacement Algorithms. FIFO (Belady\'s Anomaly), Optimal (theoretical benchmark), LRU (Least Recently Used using stack or counter).'
      },
      {
        pageNumber: 14,
        text: 'Slide 14: Thrashing & Working Set Model. Thrashing happens when a process spends more time swapping pages in and out than executing instructions. Caused by insufficient page frames for process working set.'
      },
      {
        pageNumber: 18,
        text: 'Slide 18: Translation Lookaside Buffer (TLB). High-speed associative cache. Effective Memory Access Time (EMAT) = Hit_Ratio * (TLB_access + RAM_access) + (1 - Hit_Ratio) * (TLB_access + 2 * RAM_access).'
      },
      {
        pageNumber: 22,
        text: 'Slide 22: Lab Report 2 Submission. Lab Report 2: Virtual Memory & FIFO/LRU Page Replacement Simulation in C++. Due Date: 2026-08-12.'
      },
      {
        pageNumber: 23,
        text: 'Slide 23: Term Paper: Distributed Shared Memory Architecture & Memory Consistency Models (Graded Assignment).'
      },
      {
        pageNumber: 24,
        text: 'Slide 24: Class Test 2 (Quiz): Demand Paging, Thrashing & TLB Effective Access Time. Scheduled Date: 2026-08-18.'
      },
      {
        pageNumber: 25,
        text: 'Slide 25: Semester Final Examination for CSE 3101. Date: 2026-09-10 at RUET Exam Hall.'
      }
    ]
  },
  {
    id: 'mat-2',
    name: 'CSE 3103 - DBMS Chapter 4: Normalization & Indexing.pdf',
    courseCode: 'CSE 3103',
    pageCount: 32,
    sizeFormatted: '4.8 MB',
    uploadedAt: '2026-08-12',
    slides: [
      {
        pageNumber: 1,
        text: 'CSE 3103: Database Management Systems. RUET CSE Dept. Lecture 4: Functional Dependencies & Normal Forms.'
      },
      {
        pageNumber: 3,
        text: 'Slide 3: Assignment 1: Functional Dependencies, 3NF & BCNF Decomposition Proofs. Submission Due Date: 2026-08-19.'
      },
      {
        pageNumber: 6,
        text: 'Slide 6: First & Second Normal Form (1NF & 2NF). 1NF: Atomic values only. 2NF: 1NF + No partial dependency (every non-prime attribute fully functionally dependent on candidate key).'
      },
      {
        pageNumber: 10,
        text: 'Slide 10: Third Normal Form (3NF) & Boyce-Codd (BCNF). 3NF: No transitive dependency. For X -> A, either X is superkey or A is prime. BCNF: For every X -> A, X MUST be a superkey.'
      },
      {
        pageNumber: 15,
        text: 'Slide 15: B+ Tree Indexing. Self-balancing tree data structure. All leaf nodes at same depth and linked sequentially. Internal nodes hold search keys and pointers; leaf nodes hold actual data records or record pointers.'
      },
      {
        pageNumber: 22,
        text: 'Slide 22: ACID Properties in Transactions. Atomicity (All or None), Consistency (Valid database states), Isolation (Concurrent execution equivalence), Durability (Committed changes survive system crash).'
      },
      {
        pageNumber: 28,
        text: 'Slide 28: Database Semester Project Phase 2: B+ Tree Indexing & Query Execution Engine. Final Project Submission Due: 2026-08-30.'
      }
    ]
  }
];

export const INITIAL_WEAK_TOPICS: WeakTopic[] = [
  {
    id: 'wt-1',
    topicName: 'Thrashing & Working Set Model',
    courseCode: 'CSE 3101',
    totalQuestions: 7,
    correctQuestions: 3,
    accuracy: 42,
    lastReviewed: 'Yesterday',
    recommendedReviewSlide: 'Slide 14 (OS Unit 3)'
  },
  {
    id: 'wt-2',
    topicName: 'BCNF vs 3NF Decomposition',
    courseCode: 'CSE 3103',
    totalQuestions: 8,
    correctQuestions: 5,
    accuracy: 62,
    lastReviewed: '2 days ago',
    recommendedReviewSlide: 'Slide 10 (DBMS Chapter 4)'
  },
  {
    id: 'wt-3',
    topicName: 'Effective Memory Access Time (TLB)',
    courseCode: 'CSE 3101',
    totalQuestions: 6,
    correctQuestions: 5,
    accuracy: 83,
    lastReviewed: '3 days ago',
    recommendedReviewSlide: 'Slide 18 (OS Unit 3)'
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    text: "Salam! I'm your **RUET CoPilot**. I have indexed your uploaded course slides for **CSE 3101 (OS)** and **CSE 3103 (DBMS)**. Ask me any conceptual question, request formula derivations, or ask for explanations with slide citations!",
    timestamp: 'Just now',
    citation: 'Slide 1, CSE 3101'
  }
];

export const INITIAL_DEADLINES = [
  {
    id: 'dl-1',
    title: 'Lab Report 2: Virtual Memory & FIFO/LRU Page Replacement Simulation in C++',
    courseCode: 'CSE 3101',
    dueDate: '2026-08-12', // Overdue relative to Aug 14, 2026
    type: 'lab' as const,
    sourceCitation: '[Slide 22]',
  },
  {
    id: 'dl-2',
    title: 'Class Test 2 (Quiz): Demand Paging, Thrashing & TLB Effective Access Time',
    courseCode: 'CSE 3101',
    dueDate: '2026-08-18', // Next 7 days
    type: 'quiz' as const,
    sourceCitation: '[Slide 24]',
  },
  {
    id: 'dl-3',
    title: 'Assignment 1: Functional Dependencies, 3NF & BCNF Decomposition Proofs',
    courseCode: 'CSE 3103',
    dueDate: '2026-08-19', // Next 7 days
    type: 'assignment' as const,
    sourceCitation: '[Slide 3]',
  },
  {
    id: 'dl-4',
    title: 'Database Semester Project Phase 2: B+ Tree Indexing & Query Execution Engine',
    courseCode: 'CSE 3103',
    dueDate: '2026-08-30', // Later (> 7 days)
    type: 'assignment' as const,
    sourceCitation: '[Slide 28]',
  },
  {
    id: 'dl-5',
    title: 'Semester Final Examination: CSE 3101 (Operating Systems)',
    courseCode: 'CSE 3101',
    dueDate: '2026-09-10', // Later
    type: 'exam' as const,
    sourceCitation: '[Slide 25]',
  },
  {
    id: 'dl-6',
    title: 'Term Paper: Distributed Shared Memory Architecture & Memory Consistency Models',
    courseCode: 'CSE 3101',
    dueDate: null, // Undated
    type: 'assignment' as const,
    sourceCitation: '[Slide 23]',
  },
];

