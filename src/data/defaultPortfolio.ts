import { PortfolioData } from '../types';

export const initialPortfolioData: PortfolioData = {
  personal: {
    name: 'Abu Bakkar Siddik',
    title: 'Finance Manager, IT, Technology Operations & Value Added Service',
    tagline:
      'A highly efficient and adaptable professional combining finance management, IT operations, value-added services, networking & optical fiber jointing, and creative production tools to deliver measurable impact.',
    bio: 'A highly efficient and adaptable professional with strong leadership, organization, and technical skills. Recognized as Employee of the Month (July 2026) as Finance Manager at SpeedNet Khulna and selected twice for Best Desk Organizer, progressing from Executive to Assistant Finance Manager, Finance Manager, and now IT, Technology Operations & Value Added Service.',
    detailedAbout: `I am Abu Bakkar Siddik, an adaptable Finance, IT, Technology Operations & Value Added Service professional based in Khulna, Bangladesh, with hands-on experience across financial operations, technology support, networking infrastructure, and cross-functional teams in Bangladesh and Malaysia.

Currently serving at SpeedNet. Khulna across Finance Management, IT, Technology Operations & Value Added Service—progressing from Executive to Assistant Finance Manager, Finance Manager, and now leading IT, Technology Operations & Value Added Service. Honored as Employee of the Month (July 2026) as Finance Manager and selected twice for the Best Desk Organizer Award for operational discipline and workspace excellence.

Alongside billing, server administration, and client support, I bring practical field skills in structured network setup and optical fiber jointing, supported by a daily toolkit spanning VS Code, Antigravity, Adobe Illustrator, Photoshop, Filmora, CapCut, MS Office, Google Workspace, Microsoft Teams, Discord, FileZilla, and Webmin.`,
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1600&q=80',
    email: 'iamabubakkarr@gmail.com',
    phone: '',
    location: 'Khulna, Bangladesh',
    status: '',
    availableForHire: true,
    resumeUrl: '/assets/aistudio/Abu_Bakkar_CV.._fcd2600b.pdf',
    meetingUrl: 'https://calendar.google.com',
    socials: [
      {
        id: 'soc-1',
        platform: 'LinkedIn',
        url: 'https://linkedin.com',
        iconName: 'Linkedin',
        handle: 'linkedin.com/in/abubakkarsiddik',
      },
      {
        id: 'soc-2',
        platform: 'GitHub',
        url: 'https://github.com',
        iconName: 'Github',
        handle: 'github.com/abubakkar',
      },
      {
        id: 'soc-3',
        platform: 'Email',
        url: 'mailto:iamabubakkarr@gmail.com',
        iconName: 'Mail',
        handle: 'iamabubakkarr@gmail.com',
      },
    ],
    quickStats: [
      {
        id: 'stat-1',
        label: 'Years Experience',
        value: '3+',
        suffix: '',
        description: 'IT Operations, Networking & Admin',
      },
      {
        id: 'stat-2',
        label: 'Organizations',
        value: '6',
        suffix: '',
        description: 'Bangladesh & Malaysia roles',
      },
      {
        id: 'stat-3',
        label: 'Core Tools',
        value: '12+',
        suffix: '',
        description: 'Dev, Server, Design & Office',
      },
      {
        id: 'stat-4',
        label: 'Languages',
        value: '3',
        suffix: '',
        description: 'Bangla, English & Hindi',
      },
    ],
    languages: [
      { id: 'lang-1', language: 'Bangla', proficiency: 'Native' },
      { id: 'lang-2', language: 'English', proficiency: 'Fluent' },
      { id: 'lang-3', language: 'Hindi', proficiency: 'Conversational' },
    ],
  },
  experience: [
    {
      id: 'exp-1',
      company: 'SpeedNet. Khulna',
      role: 'Finance Manager, IT, Technology Operations & Value Added Service',
      employmentType: 'Full-time',
      startDate: '2025-03',
      endDate: '',
      current: true,
      location: 'Khulna, Bangladesh',
      progression: [
        {
          title: 'Executive',
          stage: 'First Posting',
          summary: 'Daily operations, client onboarding & administrative coordination',
        },
        {
          title: 'Assistant Finance Manager',
          stage: 'Promoted',
          summary: 'Customer billing workflows, invoicing & payment reconciliation',
        },
        {
          title: 'Finance Manager',
          stage: 'Promoted',
          summary: 'Financial oversight, monthly reporting & Employee of the Month (Jul 2026)',
        },
        {
          title: 'IT, Technology Operations & Value Added Service',
          stage: 'Current Role',
          summary: 'Network & optical fiber infrastructure, servers, CRM & value-added services',
          current: true,
        },
      ],
      description:
        'Leading financial operations, cross-functional IT infrastructure, and value-added services—covering billing accounts, structured networking & optical fiber jointing, CRM/Webmin server workflows, reporting, and service coordination.',
      highlights: [
        'Awarded Employee of the Month (July 2026) as Finance Manager for excellence in billing accuracy, financial oversight, and dependable operations leadership.',
        'Selected 2× for the Best Desk Organizer Award for maintaining a disciplined, clutter-free, and highly organized workspace.',
        'Managed customer billing accounts and maintained accurate financial records, ensuring timely invoicing and payment tracking.',
        'Delivered technical support for CRM, FTP, FileZilla, Webmin, and server systems to maintain uninterrupted business processes.',
        'Configured and organized complete networking setups, optical fiber jointing, routers, switches, desktops, printers, and IP cameras.',
        'Prepared and distributed monthly payment summaries and detailed client usage reports for management and finance teams.',
        'Provided onboarding assistance and priority support for new and VIP clients, ensuring a seamless user experience.',
        'Oversaw website, SMS portal, value-added services, and billing platform updates while handling HR admin documentation and client support tickets.',
      ],
      technologies: [
        'Finance Management',
        'IT & Value Added Service',
        'Networking & Fiber Jointing',
        'CRM & Billing',
        'Webmin & FileZilla',
        'Excel Reporting',
        'NOC & Ticketing',
      ],
    },
    {
      id: 'exp-2',
      company: 'AALOKBortika Education Global Consultancy',
      role: 'Computer Operator',
      employmentType: 'Full-time',
      startDate: '2024-10',
      endDate: '2024-12',
      current: false,
      location: 'Khulna, Bangladesh',
      description:
        'Supported consultancy operations across digital record management, student visa counseling, and promotional graphic design.',
      highlights: [
        'Managed data entry, digital documentation, and accurate client record keeping for student applications.',
        'Assisted students with visa counseling and application preparation workflows.',
        'Designed promotional graphics and visual marketing materials using Illustrator and Photoshop.',
      ],
      technologies: ['Data Entry', 'Illustrator', 'Photoshop', 'MS Office'],
    },
    {
      id: 'exp-3',
      company: 'OK Delas Global Shopping',
      role: 'Tech Support & Graphics Designer',
      employmentType: 'Full-time',
      startDate: '2023-12',
      endDate: '2024-10',
      current: false,
      location: 'Remote / Malaysia',
      description:
        'Delivered responsive customer technical support, live order assistance, and promotional visual assets for e-commerce operations.',
      highlights: [
        'Assisted customers by taking orders and providing real-time live chat support.',
        'Diagnosed and resolved technical issues to ensure smooth, uninterrupted order processing.',
        'Designed promotional graphics and short video creatives supporting seasonal campaigns.',
      ],
      technologies: ['Live Chat Support', 'Tech Support', 'Photoshop', 'CapCut'],
    },
    {
      id: 'exp-4',
      company: "Bangladeshi Students' Organization Malaysia",
      role: 'Joint Secretary',
      employmentType: 'Part-time',
      startDate: '2023-09',
      endDate: '2024-09',
      current: false,
      location: 'Malaysia',
      description:
        'Led media strategy, event coordination, visual design, and community communications for Bangladeshi students across Malaysia.',
      highlights: [
        'Promoted from Media & Publication Secretary to Joint Secretary during the committee term.',
        'Coordinated community events, media outreach, graphic design assets, video edits, and news writing.',
      ],
      technologies: ['Leadership', 'Event Coordination', 'Illustrator', 'Filmora'],
    },
    {
      id: 'exp-5',
      company: 'SS High Tech SDN BHD',
      role: 'IT Tech Support',
      employmentType: 'Full-time',
      startDate: '2023-07',
      endDate: '2023-10',
      current: false,
      location: 'Malaysia',
      description:
        'Conducted QA bug testing, Point of Sale (POS) validation, and IT systems diagnostics alongside the engineering team.',
      highlights: [
        'Carried out software bug testing to identify and document system issues, enhancing overall product stability.',
        'Tested Point of Sale (POS) systems to ensure accurate transaction processing and a seamless user experience.',
        'Collaborated with the IT team to diagnose and fix technical problems, improving system dependability.',
      ],
      technologies: ['QA Bug Testing', 'POS Systems', 'IT Diagnostics', 'Technical Support'],
    },
    {
      id: 'exp-6',
      company: 'Print N GO',
      role: 'Customer Service & Graphics Designer',
      employmentType: 'Part-time',
      startDate: '2022-03',
      endDate: '2024-10',
      current: false,
      location: 'Malaysia',
      description:
        'Delivered part-time graphic design, print production, and customer service operations in a fast-paced retail studio.',
      highlights: [
        'Handled custom graphic design, printing, photocopying, and client consultation workflows.',
        'Managed daily front-desk service requests with high accuracy and quick turnaround times.',
      ],
      technologies: ['Illustrator', 'Photoshop', 'Print Production', 'Customer Service'],
    },
  ],
  education: [
    {
      id: 'edu-bachelor',
      institution: 'Multimedia University Malaysia (Cyberjaya Campus)',
      degree: 'Bachelor of Information Technology',
      field: 'Information Technology',
      startDate: '2022-12',
      endDate: '2025-03',
      current: false,
      grade: 'Major in Information Technology',
      location: 'Cyberjaya, Malaysia',
      highlights: [
        'Completed core coursework in Software Systems, Networking, Web Technologies, and IT Operations.',
        "Served as Joint Secretary at Bangladeshi Students' Organization Malaysia (2023–2024).",
      ],
    },
    {
      id: 'edu-2',
      institution: 'Govt. Sundarban Adarsha College',
      degree: 'Higher Secondary School Certificate (H.S.C)',
      field: 'Business Studies',
      startDate: '2018',
      endDate: '2019',
      current: false,
      grade: 'Major in Business Studies',
      location: 'Khulna, Bangladesh',
      highlights: [
        'Focused on Accounting, Finance, Management, and Business Operations fundamentals.',
      ],
    },
  ],
  certifications: [
    {
      id: 'award-eotm-2026',
      name: 'Employee of the Month — July 2026 (Finance Manager)',
      issuer: 'SpeedNet. Khulna',
      issueDate: '2026-07',
      credentialId: 'AWARD · FINANCE MANAGER',
      credentialUrl: '',
    },
    {
      id: 'award-desk-2x',
      name: '2× Best Desk Organizer Award',
      issuer: 'SpeedNet. Khulna',
      issueDate: '2026',
      credentialId: '2× WINNER · WORKSPACE EXCELLENCE',
      credentialUrl: '',
    },
    {
      id: 'cert-1',
      name: 'Microsoft Excel Advanced Analytics (Pivot Table, VLOOKUP, SumIF)',
      issuer: 'Financial & Operations Reporting',
      issueDate: '2024-08',
      credentialId: 'EXCEL-OPS-2024',
      credentialUrl: '',
    },
    {
      id: 'cert-2',
      name: 'IT Infrastructure, Networking, Optical Fiber & NOC Operations',
      issuer: 'Practical Production Systems',
      issueDate: '2025-01',
      credentialId: 'NOC-IT-2025',
      credentialUrl: '',
    },
  ],
  skills: [
    {
      id: 'cat-1',
      category: 'Networking & IT Infrastructure',
      skills: [
        { id: 's-1', name: 'Networking Setup & Structured Cabling', level: 95, levelLabel: 'Expert', featured: true },
        { id: 's-2', name: 'Optical Fiber Splicing & Jointing', level: 93, levelLabel: 'Expert', featured: true },
        { id: 's-3', name: 'IT Tech Support, Routers & IP Cameras', level: 95, levelLabel: 'Expert', featured: true },
        { id: 's-4', name: 'CRM, FTP & Billing Systems', level: 94, levelLabel: 'Expert' },
        { id: 's-5', name: 'NOC, Operating Systems & Support Ticketing', level: 92, levelLabel: 'Advanced' },
        { id: 's-6', name: 'POS & Software Bug Testing', level: 88, levelLabel: 'Advanced' },
      ],
    },
    {
      id: 'cat-2',
      category: 'Development & Server Tools',
      skills: [
        { id: 's-7', name: 'VS Code', level: 92, levelLabel: 'Expert', featured: true },
        { id: 's-8', name: 'Antigravity', level: 91, levelLabel: 'Expert', featured: true },
        { id: 's-9', name: 'FileZilla (FTP / Server Transfers)', level: 94, levelLabel: 'Expert', featured: true },
        { id: 's-10', name: 'Webmin (Linux Server Administration)', level: 90, levelLabel: 'Advanced' },
      ],
    },
    {
      id: 'cat-3',
      category: 'Creative Design & Video Tools',
      skills: [
        { id: 's-11', name: 'Adobe Illustrator', level: 93, levelLabel: 'Expert', featured: true },
        { id: 's-12', name: 'Adobe Photoshop', level: 92, levelLabel: 'Expert', featured: true },
        { id: 's-13', name: 'Wondershare Filmora', level: 90, levelLabel: 'Advanced', featured: true },
        { id: 's-14', name: 'CapCut Video Editing', level: 91, levelLabel: 'Advanced' },
      ],
    },
    {
      id: 'cat-4',
      category: 'Productivity, Finance & Collaboration',
      skills: [
        { id: 's-15', name: 'MS Office & Excel (Pivot, VLOOKUP, SumIF)', level: 96, levelLabel: 'Expert', featured: true },
        { id: 's-16', name: 'Google Workspace', level: 95, levelLabel: 'Expert', featured: true },
        { id: 's-17', name: 'Microsoft Teams & Discord', level: 94, levelLabel: 'Expert' },
        { id: 's-18', name: 'Billing, Financial Records & Team Leadership', level: 93, levelLabel: 'Expert' },
      ],
    },
  ],
  activities: [
    {
      id: 'act-speednet-khulna-cms',
      title: 'SpeedNet Khulna — Optical Fiber ISP Platform & Full-Stack CMS',
      subtitle: 'Optical Fiber ISP Platform, 3D Book Library & Master Admin CMS',
      category: 'Project',
      categoryLabel: 'Featured Full-Stack Project · ISP & CMS',
      role: 'Full-Stack Web Designer & Developer',
      organization: 'SpeedNet. Khulna',
      period: '2026',
      description:
        'Designed and engineered a modern, high-converting full-stack web platform for SpeedNet Khulna, an optical fiber broadband ISP in Bangladesh. The application features an interactive 3D coverflow broadband package showcase, multi-branch Khulna coverage directory, sequential connection booking system (SPD_KHL_001) with dual Email + WhatsApp API notifications, an AI-powered bilingual Bengali/English support assistant (SpeedNet Care), and two flagship community portals — "Speed Shelf" (an interactive 3D page-flip book library with dynamic category/topic filtering and borrowing system) and "SpeedNet Elite Club" (a VIP membership & local partner discount showcase) — all powered by a custom Master Admin CMS for managing packages, books, cover uploads, offices, career openings, global metrics, and customer submissions.',
      metrics: '50–200 Mbps Fiber Plans · Speed Shelf 3D Library · Elite Club VIP · Master Admin CMS',
      highlights: [
        'Interactive 3D Coverflow Package Deck & VAT-transparent Broadband Plan Explorer (50–200 Mbps)',
        'Speed Shelf Community Library featuring 3D realistic book-opening animation, bookshelf cards, dynamic Category & Related Topic filters, and newest-first publishing',
        'SpeedNet Elite Club Partner Directory with frosted glassmorphism cards and brand-matched partner logos',
        'Automated Connection Request Pipeline with permanent sequential ticket references (SPD_KHL_001) and independent Email + WhatsApp notification delivery',
        'Role-protected Admin CMS supporting real-time CRUD for packages, books (with cover image upload), branch offices, careers, site metrics, and submission tracking',
        'Responsive design across desktop and portrait viewports with clean security hardening (rate limiting, sanitized inputs, Bearer token auth)',
      ],
      tags: [],
      demoUrl: '',
      githubUrl: '',
      showCaseStudyAction: true,
      image: '/assets/aistudio/speednet_01_hero_487cf36a.png',
      gallery: [
        {
          title: 'Hero & Unlimited Internet Pass',
          caption:
            'High-converting optical fiber ISP landing experience featuring the interactive Hyper 80 subscriber pass card, quick coverage actions, and 24/7 SpeedNet Care live assistant.',
          url: '/assets/aistudio/speednet_01_hero_487cf36a.png',
        },
        {
          title: 'Broadband Packages Explorer (50–200 Mbps)',
          caption:
            'VAT-transparent symmetrical fiber broadband plans (Super 50, NextGen 65, Hyper 80 up to 200 Mbps) with tier filter tabs and highlighted active plan selection.',
          url: '/assets/aistudio/speednet_02_packages_6465b3a3.png',
        },
        {
          title: 'Connection Booking Pipeline & FAQ',
          caption:
            'Automated subscriber intake workflow generating sequential ticket references (SPD_KHL_001) with dual Email + WhatsApp alerts alongside an interactive FAQ accordion.',
          url: '/assets/aistudio/speednet_04_booking_faq_0a7a47e1.png',
        },
        {
          title: 'Speed Shelf — 3D Open Book Library',
          caption:
            'Flagship corporate office community book library featuring realistic 3D open-book presentation, bilingual literary quotes, and free 14-day borrowing across Khulna.',
          url: '/assets/aistudio/speednet_06_speed_shelf_3d_fb14473a.png',
        },
        {
          title: 'Speed Shelf — Bookshelf & Dynamic Filters',
          caption:
            'Interactive hardcover bookshelf gallery with instant keyword search, dynamic Category & Related Topic filters, hover-tilt book previews, and newest-first CMS publishing.',
          url: '/assets/aistudio/speednet_07_speed_shelf_gallery_f96c1074.png',
        },
        {
          title: 'SpeedNet Elite Club Partner Directory',
          caption:
            'VIP subscriber benefits portal showcasing local Khulna partner discounts (Popular Diagnostic, Walton Plaza, Herlan, Exclusive Kaniz) with category filters and frosted glass cards.',
          url: '/assets/aistudio/speednet_08_elite_club_partners_b6109ee7.png',
        },
        {
          title: 'About Us & Divisional Fiber Network',
          caption:
            'Brand story and live infrastructure metrics highlighting 10+ years of broadband excellence, Divisional Khulna network coverage, 99.98% core uptime, and 100+ Gbps peering capacity.',
          url: '/assets/aistudio/speednet_09_about_us_0b172939.png',
        },
      ],
      featured: true,
    },
    {
      id: 'act-speed4you-portal',
      title: 'Speed4You Portal',
      subtitle: 'Full-Stack ISP Entertainment & OTT Streaming Platform',
      category: 'Project',
      categoryLabel: 'Featured Project · Full-Stack OTT Platform',
      role: 'Full-Stack Developer',
      organization: 'ISP Entertainment Network',
      period: '2026',
      description:
        'A high-performance entertainment streaming web portal designed for ISP networks, supporting instant catalog search, dynamic TMDB metadata enrichment, transparent cast layout, software downloads, and a dedicated upcoming movies view.',
      metrics: 'Instant Catalog Search · Dynamic TMDB Sync · 4K/1080p Dual-Audio · Software Hub',
      highlights: [
        'Cinema Details UI: 2-row frosted-glass cast grid, responsive layout, and sleek bottom sound helper.',
        'Live Ticker: Auto-scrolling upcoming releases marquee with real-time countdown badges (e.g. IN 30 DAYS) and dedicated /upcoming view-all page.',
        'Faceted Search & Filters: Instant search by genres, audio (dual-audio), languages (Bangla, Hindi, English), and resolution tags (4K, 1080p, HDTS).',
        'In-House Software Hub: Category-based desktop utility & software downloads with admin management.',
        'Admin Capabilities: Automated metadata matching, duplicate detection, and streaming health monitoring.',
      ],
      tags: [],
      demoUrl: '',
      githubUrl: '',
      showCaseStudyAction: true,
      image: '/assets/aistudio/01_homepage_top_and_latest_216bf713.png',
      gallery: [
        {
          title: 'Homepage & Latest Releases',
          caption:
            'High-speed ISP entertainment portal with Ctrl+K instant search, Movies, Upcoming, Series, Live TV, Software, Partner FTP, Watchlist, and Latest Releases catalog.',
          url: '/assets/aistudio/01_homepage_top_and_latest_216bf713.png',
        },
        {
          title: 'Upcoming Movies Live Ticker',
          caption:
            'Auto-scrolling upcoming releases marquee with real-time countdown badges (IN 30 DAYS) alongside Bollywood & Hindi Dubbed catalog rows.',
          url: '/assets/aistudio/02_upcoming_movies_ticker_aec9eea7.png',
        },
        {
          title: 'Bangla Movies Section',
          caption:
            'Curated Dhallywood & Tollywood Bangla movies catalog with 1080p resolution tags, trending indicators, and quick preview controls.',
          url: '/assets/aistudio/03_bangla_movies_section_e3e17727.png',
        },
        {
          title: 'Upcoming View-All & Faceted Search',
          caption:
            'Dedicated /upcoming catalog page with multi-faceted sidebar filters by genre, language, audio track, industry, and release year.',
          url: '/assets/aistudio/04_upcoming_view_all_page_53509743.png',
        },
        {
          title: 'Cinema Details UI & Cast Grid',
          caption:
            'Dark glassmorphic movie spotlight featuring TMDB metadata, 2-row frosted-glass Top Cast grid, trailer/download actions, and sleek bottom sound helper notice.',
          url: '/assets/aistudio/05_movie_details_ranabaali_dceda43c.png',
        },
        {
          title: 'In-House Software Portal Hub',
          caption:
            'Dark glass Software & Tools Library with locally cached high-speed binaries, platform/category filters (Windows, macOS, Linux, Android), and multi-edition selector.',
          url: '/assets/aistudio/06_software_portal_hub_3865f061.png',
        },
      ],
      featured: true,
    },
    {
      id: 'act-speednet-rupsha',
      title: 'SpeedNet Rupsha — ISP Operations & Financial Management Suite',
      category: 'Project',
      categoryLabel: 'Full-Stack Web App / SaaS UI',
      role: 'Lead Full-Stack Developer & Operations Architect',
      organization: 'SpeedNet. Khulna',
      period: '2025 – 2026',
      description:
        'Bilingual (English & Bangla) ISP operations, fiber store inventory ledger, dual A5 landscape PDF invoicing, financial treasury & loan auditing web application with two-way Google Sheets sync and installable mobile PWA support.',
      metrics: 'Bilingual EN/BN · 5-Role RBAC · Dual A5 PDF · Two-Way Google Sheets Sync',
      highlights: [
        'Bilingual (English + Bangla) customer registration, connection scheduling & live status manager',
        'Fiber cable, TJ box & patch cord store catalog and customer material distribution cost-vs-revenue ledger',
        'Dual A5 landscape invoice center with instant print preview & PDF/CSV export',
        'Multi-fund treasury management (Service Charge Pool, Office Fund, Loan Fund), business loan tracker, expense approval workflow & dynamic Expense Category manager',
        'Role-based CRUD access control (Super Admin, Operations Manager, Accounts Officer, Store Keeper, Field Technician)',
        'Two-way Google Sheets database backup & auto-sync via Google Apps Script',
      ],
      tags: [],
      githubUrl: 'https://github.com/iamkingokk/SpeedNet-Rupsha',
      demoUrl: '',
      image: '/assets/aistudio/01-portal-home_ff6b574c.png',
      gallery: [
        {
          title: 'Portal Home & Role-Based Login',
          caption: 'Unified entry portal with direct Public Registration Form, Staff Expense Entry Form, and Role-Based User Management Login.',
          url: '/assets/aistudio/01-portal-home_ff6b574c.png',
        },
        {
          title: 'Bilingual Registration Form',
          caption: 'Bangla & English broadband connection intake form with package selection (50 Mbps to 200 Mbps) and work order creation.',
          url: '/assets/aistudio/02-registration-form_5e28d3c4.png',
        },
        {
          title: 'Customer Overview Dashboard',
          caption: 'Live subscriber KPIs, Pending/Processing status workflow, connection schedule bar chart, and package performance analytics.',
          url: '/assets/aistudio/03-customer-overview-dashboard_7cda0cd5.png',
        },
        {
          title: 'Dual A5 Landscape Invoice',
          caption: 'A5 landscape (210 × 148 mm) Dual Invoice Center separating Product Material Slip and Cost & Profit invoice with Print & PDF export.',
          url: '/assets/aistudio/04-a5-landscape-invoice_3a9ae216.png',
        },
        {
          title: 'Expense Audit Report',
          caption: 'Multi-fund treasury reconciliation (Service Charge Pool, Office Fund, Loan Fund, Employee Pocket Due) with running chronological statement.',
          url: '/assets/aistudio/05-expense-audit-report_a810f4ae.png',
        },
        {
          title: 'Expense Category Manager',
          caption: 'Dynamic directory managing Daily Expense Categories and Product Expense Categories synced automatically across all forms and reports.',
          url: '/assets/aistudio/06-expense-category_14dc06b3.png',
        },
        {
          title: 'Mobile Responsive View',
          caption: 'Installable mobile-friendly PWA view for field technicians and managers showing live metrics and quick status updates on the go.',
          url: '/assets/aistudio/07-mobile-responsive-view_239bbed6.png',
        },
      ],
      featured: true,
    },
    {
      id: 'act-1',
      title: 'SpeedNet Network Architecture, Fiber & Billing Ops',
      category: 'Project',
      role: 'Admin & IT Officer',
      organization: 'SpeedNet. Khulna',
      period: '2025 – Present',
      description:
        'Organized structured office & ISP networking, optical fiber jointing, Webmin/FileZilla server administration, customer billing workflows, and monthly Excel analytics.',
      metrics: 'Uninterrupted Network & Billing Operations',
      tags: ['Networking', 'Fiber Jointing', 'Webmin', 'CRM & Billing'],
      demoUrl: 'https://speednetkhulna.com',
      image:
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
      featured: true,
    },
    {
      id: 'act-2',
      title: 'Enterprise POS Quality Assurance & Bug Diagnostics',
      category: 'Project',
      role: 'IT Tech Support',
      organization: 'SS High Tech SDN BHD',
      period: '2023',
      description:
        'Executed structured software bug testing and Point of Sale (POS) transaction verification to enhance system reliability and checkout stability.',
      metrics: 'Higher Transaction Accuracy & System Stability',
      tags: ['POS Testing', 'QA', 'IT Support', 'Diagnostics'],
      demoUrl: 'https://sshightech.example.com',
      image:
        'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80',
      featured: true,
    },
    {
      id: 'act-3',
      title: 'Community Media, Publications & Event Leadership',
      category: 'Leadership',
      role: 'Joint Secretary',
      organization: "Bangladeshi Students' Organization Malaysia",
      period: '2023 – 2024',
      description:
        'Led visual design in Illustrator & Photoshop, video editing in Filmora & CapCut, news writing, and cross-campus event coordination.',
      metrics: 'Promoted to Joint Secretary',
      tags: ['Leadership', 'Illustrator', 'Filmora', 'Events'],
      demoUrl: 'https://bsom.example.com',
      image:
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
      featured: true,
    },
    {
      id: 'act-4',
      title: 'E-Commerce Promotional Design & Live Support Hub',
      category: 'Project',
      role: 'Tech Support & Graphics Designer',
      organization: 'OK Delas Global Shopping',
      period: '2023 – 2024',
      description:
        'Combined real-time customer technical assistance and order processing with high-converting promotional graphic design and video creatives.',
      metrics: 'Faster Order Resolution & Campaign Delivery',
      tags: ['E-Commerce', 'Photoshop', 'CapCut', 'Live Support'],
      demoUrl: 'https://okdelas.example.com',
      image:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
      featured: false,
    },
  ],
  hobbies: [
    {
      id: 'hob-1',
      name: 'Graphic Design & Video Editing',
      iconName: 'Camera',
      description: 'Crafting clean visuals, brand graphics, and engaging edits using Illustrator, Photoshop, Filmora, and CapCut.',
      details: 'Passionate about sharp typography, balanced visual layouts, and crisp storytelling.',
      tags: ['Illustrator', 'Photoshop', 'Filmora', 'CapCut'],
    },
    {
      id: 'hob-2',
      name: 'Networking & Tech Exploration',
      iconName: 'Cpu',
      description: 'Building tidy network topologies, fiber connectivity setups, and exploring modern tools like VS Code, Antigravity, and Webmin.',
      details: 'Always exploring reliable infrastructure workflows that connect hardware with everyday productivity.',
      tags: ['Networking', 'Fiber', 'VS Code', 'Antigravity'],
    },
    {
      id: 'hob-3',
      name: 'Community & Event Organizing',
      iconName: 'BookOpen',
      description: 'Bringing students and teams together through organized initiatives, Teams/Discord collaboration, and publications.',
      details: 'Experience coordinating campus events, editorial stories, and collaborative teams.',
      tags: ['Leadership', 'Teams', 'Discord', 'Community'],
    },
  ],
  aiConfig: {
    botName: "Abu Bakkar's Assistant",
    welcomeMessage: '',
    tone: 'professional',
    customInstructions: '',
    suggestedQuestions: [],
  },
  theme: {
    primaryHue: 'indigo',
    darkMode: true,
  },
  messages: [],
  reviews: [
    {
      id: 'rev-seed-1',
      name: 'Mahmudul Hasan',
      role: 'Operations Manager',
      company: 'SpeedNet Khulna',
      rating: 5,
      comment:
        'Abu Bakkar handles networking setups, optical fiber jointing, CRM billing, and server tools with remarkable calm and reliability. Our monthly reporting and client support turnaround improved noticeably under his coordination.',
      approved: true,
      createdAt: '2025-10-18T10:00:00.000Z',
    },
    {
      id: 'rev-seed-2',
      name: 'Tanvir Ahmed',
      role: 'Executive Committee Member',
      company: "Bangladeshi Students' Organization Malaysia",
      rating: 5,
      comment:
        'A dependable leader and creative problem solver. Whether designing event visuals in Illustrator and Photoshop, editing highlight videos, or coordinating campus teams, he always delivers clean work on time.',
      approved: true,
      createdAt: '2025-08-12T14:30:00.000Z',
    },
  ],
};
