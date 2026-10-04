export const departments = [
  {
    id: "phlebotomy",
    name: "Phlebotomy",
    short: "Phlebotomy",
    icon: "syringe",
    accent: "ochre",
    description: "Collection, identification and pre-analytical care.",
    benches: [{ id: "collection", name: "Blood collection" }],
  },
  {
    id: "haematology",
    name: "Haematology",
    short: "Haematology",
    icon: "drop",
    accent: "clay",
    description: "Blood cells, haemostasis and transfusion science.",
    benches: [
      { id: "general", name: "General Haematology" },
      { id: "blood-bank", name: "Blood Transfusion Science" },
    ],
  },
  {
    id: "microbiology",
    name: "Medical Microbiology & Parasitology",
    short: "Microbiology",
    icon: "micro",
    accent: "moss",
    description: "From specimen to organism, and finding to interpretation.",
    benches: [
      { id: "bacteriology", name: "Bacteriology" },
      { id: "parasitology", name: "Parasitology" },
      { id: "mycology", name: "Medical Mycology" },
    ],
  },
  {
    id: "chemical-pathology",
    name: "Chemical Pathology",
    short: "Chemical Pathology",
    icon: "flask",
    accent: "teal",
    description: "Biochemistry of body fluids and analytical methods.",
    benches: [{ id: "chemistry", name: "Clinical chemistry" }],
  },
  {
    id: "histopathology",
    name: "Histopathology",
    short: "Histopathology",
    icon: "layers",
    accent: "plum",
    description: "Tissue preparation, sectioning and staining.",
    benches: [
      { id: "tissue", name: "Tissue processing & staining" },
      { id: "cytology", name: "Cytology" },
    ],
  },
  {
    id: "immunology",
    name: "Immunology & Serology",
    short: "Immunology",
    icon: "drop",
    accent: "clay",
    description: "Immunoassays, infection serology and immune investigations.",
    benches: [{ id: "serology", name: "Immunology & Serology" }],
  },
  {
    id: "molecular-systems",
    name: "Molecular Diagnostics & Laboratory Systems",
    short: "Molecular & Systems",
    icon: "layers",
    accent: "teal",
    description:
      "Molecular methods, quality systems and supervised competency.",
    benches: [
      { id: "molecular", name: "Molecular Diagnostics" },
      { id: "lab-systems", name: "Laboratory Systems & Learning" },
    ],
  },
] as const;
export const benches = departments.flatMap((d) =>
  d.benches.map((b) => ({ ...b, department: d })),
);
