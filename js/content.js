export const siteData = {
  user: {
    name: "Lampros Trifyllis",
    role: "AI Engineer | Systems Developer | Theoretical Physicist",
    focus: "Agentic Systems, RAG Architectures, Theoretical Physics (SMEFT), Formal Verification",
    email: ['info', 'nullsequitur.com'].join('@'),
    homepage: "https://nullsequitur.com",
    github: "https://github.com/nullsequitur",
    linkedin: "https://www.linkedin.com/in/lampros-trifyllis-5ab79a413/",
    inspire: "https://inspirehep.net/authors/1674064"
  },
  cv: {
    heading: "CURRICULUM VITAE — LAMPROS TRIFYLLIS",
    role: "AI Engineer | Systems Developer | Theoretical Physicist (PhD)",
    focus: "Agentic Workflows, Enterprise RAG, SMEFT, Formal Verification",
    education: [
      {
        title: "PhD in Theoretical High Energy Physics",
        period: "2022",
        institution: "University of Ioannina",
        details: "Thesis: Theoretical and phenomenological aspects of SMEFT (Advisor: Prof. A. Dedes)"
      }
    ],
    experience: [
      {
        title: "AI Engineer",
        org: "NIKI Digital Engineering",
        period: "2022 – Present",
        details: "Production RAG pipelines, agentic execution harnesses, vector embedding search."
      },
      {
        title: "Adjunct Lecturer",
        org: "University of Ioannina, Dept. of Physics",
        period: "",
        details: "Courses: New Technologies in Science Education (Python, Git, Linux, AI dev) & Quantum Information Theory (Qiskit)."
      },
      {
        title: "Contributor",
        org: "KEDIMA (Center for Teaching and Learning, UoI)",
        period: "",
        details: ""
      }
    ],
    publications: [
      {
        title: "SmeftFR",
        description: "Automated Feynman Rules & Lagrangians for SMEFT (Computer Physics Communications / JHEP)",
        url: "https://arxiv.org/abs/1908.05295"
      },
      {
        title: "INSPIRE-HEP",
        description: "Full publication record",
        url: "https://inspirehep.net/authors/1674064"
      }
    ]
  },
  skills: {
    ai: [
      "Agentic Harnesses & Workflows",
      "Enterprise RAG Architectures",
      "Vector Embeddings & Search",
      "LLM Evaluation & Benchmarking",
      "Multi-Agent Collaboration",
      "Knowledge Graphs & AST Memory"
    ],
    sys: [
      "Arch Linux",
      "Docker & Kubernetes",
      "Neovim (Lua)",
      "Git/GitHub Actions",
      "Nix & Dotfiles Automation",
      "Local LLM Serving (vLLM, Ollama)",
      "System Hardening"
    ],
    academic: [
      "Theoretical High Energy Physics",
      "Standard Model Effective Field Theory (SMEFT)",
      "Automated Feynman Rules (SmeftFR)",
      "Quantum Information Theory",
      "Interactive Theorem Proving (Lean 4)",
      "Wolfram Mathematica & LaTeX"
    ],
    languages: [
      "Python",
      "C",
      "Bash",
      "Go",
      "Lua",
      "SQL",
      "JavaScript",
      "Mathematica",
      "Lean 4"
    ]
  },
  filesystem: {
    "ai_ml": {
      type: "directory",
      icon: "🧠",
      title: "AI Engineering",
      subtitle: "Autonomous Systems & RAG Architecture",
      children: {
        "niki_digital": {
          type: "file",
          title: "AI Engineer @ NIKI Digital Engineering",
          subtitle: "Production AI & Enterprise Workflows",
          synopsis: "Designing and deploying production-grade RAG architectures, multi-agent evaluation harnesses, vector embedding pipelines, and LLM-assisted engineering tools.",
          stack: ["Python", "RAG", "Agentic Workflows", "Vector DBs", "LLMs", "Docker"],
          url: "https://www.nikidm.eu/"
        },
        "agents": {
          type: "file",
          title: "Agentic Systems & Harnesses",
          subtitle: "Autonomous Workflows & Multi-Agent Teams",
          synopsis: "Engineering autonomous agent harnesses, tool-use evaluation benches, recursive reasoning loops, and deterministic execution environments for AI agents.",
          stack: ["Python", "Agent Harnesses", "Tool Calling", "Sandboxing", "Evaluation"],
          url: "https://github.com/nullsequitur"
        },
        "graph_memory": {
          type: "file",
          title: "Knowledge Graphs & AST Intelligence",
          subtitle: "Code Context & Persistent Agent Memory",
          synopsis: "Building persistent knowledge graph structures for codebases and agent contexts. Utilizing community detection, god-node extraction, and semantic routing to scale reasoning.",
          stack: ["Knowledge Graphs", "AST", "Graph RAG", "Code Intelligence"],
          url: "https://github.com/nullsequitur"
        }
      }
    },
    "sys_infra": {
      type: "directory",
      icon: "🐧",
      title: "Systems & Infrastructure",
      subtitle: "DevOps, Linux & Developer Environments",
      children: {
        "albedo": {
          type: "file",
          title: "Albedo Color System",
          subtitle: "Four Eclipse-Inspired OKLCH Themes",
          synopsis: "Open-source four-flavor, 26-token color system calibrated in OKLCH (Umbra, Penumbra, Antumbra, Corona) with deterministic builds across 15 terminal, editor, browser, and web ports.",
          stack: ["OKLCH", "Python", "CSS", "Neovim", "Terminals", "Color Science"],
          url: "https://albedo.nullsequitur.com/"
        },
        "nvimx": {
          type: "file",
          title: "nvimx",
          subtitle: "Modular Neovim Lua IDE",
          synopsis: "A high-performance, modular Neovim configuration built in pure Lua. Features fast cold boot (<20ms), LSP, Treesitter, DAP debugging, and custom modal workflows.",
          stack: ["Lua", "Neovim", "LSP", "Treesitter", "Vimscript"],
          url: "https://github.com/nullsequitur/nvimx"
        },
        "archlinux": {
          type: "file",
          title: "Arch Linux Workstation & Dotfiles",
          subtitle: "Tiling WM & System Automation",
          synopsis: "Customized, reproducible workstation environment on Arch Linux. Features Wayland/Hyprland tiling window management, custom shell automation, and system hardening.",
          stack: ["Arch Linux", "Bash", "Wayland", "Hyprland", "Systemd", "Zsh"],
          url: "https://github.com/nullsequitur"
        },
        "docker_k8s": {
          type: "file",
          title: "Cloud & Local Inference Infra",
          subtitle: "Docker, Kubernetes & LLM Serving",
          synopsis: "Containerized deployments, reproducible microservice setups with Docker and Kubernetes, and local inference server deployments with vLLM and Ollama.",
          stack: ["Docker", "Kubernetes", "Linux", "CI/CD", "vLLM", "CUDA"],
          url: "https://github.com/nullsequitur"
        }
      }
    },
    "academic": {
      type: "directory",
      icon: "📚",
      title: "Academic & Research",
      subtitle: "Theoretical Physics, Publications & Teaching",
      children: {
        "phd": {
          type: "file",
          title: "PhD in Theoretical Physics",
          subtitle: "University of Ioannina (2022)",
          synopsis: "Doctoral dissertation: \"Theoretical and phenomenological aspects of the standard model effective field theory\" (SMEFT) under Prof. Athanasios Dedes. Focused on higher-dimensional operators and automated perturbation theory.",
          stack: ["SMEFT", "Field Theory", "Mathematica", "LaTeX", "Phenomenology"],
          url: "https://inspirehep.net/authors/1674064"
        },
        "smeftfr": {
          type: "file",
          title: "SmeftFR Package",
          subtitle: "Computer Physics Communications & JHEP",
          synopsis: "Principal co-author and core developer of SmeftFR, an automated Feynman Rules and Lagrangian generation package for SMEFT in Mathematica/FeynRules, widely cited in high-energy physics phenomenology.",
          stack: ["Mathematica", "FeynRules", "Symbolic Computation", "QFT"],
          url: "https://arxiv.org/abs/1908.05295"
        },
        "uoi_lecturer": {
          type: "file",
          title: "Adjunct Lecturer",
          subtitle: "University of Ioannina (Dept. of Physics)",
          synopsis: "Teaching undergraduate and postgraduate courses: \"New Technologies in Natural Science Education\" (Python, Git/GitHub, Linux environments, AI-assisted development) and \"Quantum Information Theory\" (qubits, quantum gates, Qiskit circuits).",
          stack: ["Python", "Git", "Linux", "Qiskit", "Pedagogy"],
          url: "https://www.physics.uoi.gr/"
        },
        "kedima": {
          type: "file",
          title: "KEDIMA Teaching Center",
          subtitle: "Center for Teaching & Learning (UoI)",
          synopsis: "Active involvement in the university's Center for Teaching and Learning, driving modern digital methodologies, collaborative computational tools, and innovative university pedagogy.",
          stack: ["Higher Education", "Curriculum Design", "Digital Pedagogy"],
          url: "https://kedima.uoi.gr/"
        },
        "formal_methods": {
          type: "file",
          title: "Formal Verification & Lean 4",
          subtitle: "Interactive Theorem Proving",
          synopsis: "Exploring formal verification and interactive theorem proving with Lean 4, formalizing mathematical physics structures and verified computational logic.",
          stack: ["Lean 4", "Formal Verification", "Type Theory", "Logic"],
          url: "https://github.com/nullsequitur"
        },
        "qit_notes": {
          type: "file",
          title: "Quantum Information Theory Notes",
          subtitle: "Quantum Computing & Circuits",
          synopsis: "Lecture notes and computational notebooks exploring quantum gates, Bell states, quantum teleportation, and quantum circuit simulations with Qiskit.",
          stack: ["Qiskit", "Quantum Computing", "Python", "Jupyter"],
          url: "https://github.com/nullsequitur/qit-notes"
        }
      }
    }
  }
};
