// Starter question bank so practice works on first run. Add more from the Admin panel
// (single form or bulk JSON/CSV import). answer = index of the correct option (0–3).
module.exports = [
  // Physics
  { unitId: 'phy-mech', question: 'The dimensional formula of Planck\'s constant is the same as that of:', options: ['Energy', 'Linear momentum', 'Angular momentum', 'Power'], answer: 2, explanation: 'h = E/ν has units J·s = kg m² s⁻¹, the same as angular momentum (L = mvr).' },
  { unitId: 'phy-mech', question: 'A body is projected at 45° with speed u. Its horizontal range is:', options: ['u²/g', 'u²/2g', '2u²/g', 'u²/4g'], answer: 0, explanation: 'R = u² sin2θ / g; at θ = 45°, sin 90° = 1, so R = u²/g (maximum range).' },
  { unitId: 'phy-mech', question: 'Escape velocity from the Earth\'s surface is approximately:', options: ['7.9 km/s', '11.2 km/s', '3.0 km/s', '42 km/s'], answer: 1, explanation: 'vₑ = √(2gR) ≈ 11.2 km/s; 7.9 km/s is the orbital velocity near the surface.' },
  { unitId: 'phy-heat', question: 'In an isothermal process for an ideal gas, which quantity is zero?', options: ['Work done', 'Heat supplied', 'Change in internal energy', 'Change in volume'], answer: 2, explanation: 'Internal energy of an ideal gas depends only on temperature; constant T ⇒ ΔU = 0, so Q = W.' },
  { unitId: 'phy-wave', question: 'In Young\'s double slit experiment, fringe width is:', options: ['λD/d', 'λd/D', 'Dd/λ', 'λ/Dd'], answer: 0, explanation: 'β = λD/d, where D = slit–screen distance and d = slit separation.' },
  { unitId: 'phy-elec', question: 'Kirchhoff\'s junction law is based on conservation of:', options: ['Energy', 'Charge', 'Momentum', 'Mass'], answer: 1, explanation: 'The sum of currents entering a junction equals the sum leaving — charge cannot accumulate.' },
  { unitId: 'phy-estat', question: 'The SI unit of capacitance is:', options: ['Coulomb', 'Volt', 'Farad', 'Henry'], answer: 2, explanation: 'C = Q/V; 1 farad = 1 coulomb per volt.' },
  { unitId: 'phy-modern', question: 'The half-life of a radioactive sample is 10 days. Fraction remaining after 30 days:', options: ['1/3', '1/6', '1/8', '1/9'], answer: 2, explanation: '30 days = 3 half-lives; (1/2)³ = 1/8.' },
  { unitId: 'phy-modern', question: 'Which logic gate gives output 1 only when all inputs are 1?', options: ['OR', 'AND', 'NOR', 'XOR'], answer: 1, explanation: 'AND gate: Y = A·B, which is 1 only when both inputs are 1.' },

  // Chemistry
  { unitId: 'chem-phys', question: 'Number of moles in 22 g of CO₂ is:', options: ['0.25', '0.5', '1', '2'], answer: 1, explanation: 'Molar mass of CO₂ = 44 g/mol; 22/44 = 0.5 mol.' },
  { unitId: 'chem-phys', question: 'The hybridization of carbon in methane (CH₄) is:', options: ['sp', 'sp²', 'sp³', 'dsp²'], answer: 2, explanation: 'Four σ-bonds, tetrahedral geometry, bond angle 109.5° ⇒ sp³.' },
  { unitId: 'chem-phys', question: 'pH of a 0.001 M HCl solution is:', options: ['1', '2', '3', '11'], answer: 2, explanation: 'Strong acid fully ionizes: [H⁺] = 10⁻³ M ⇒ pH = 3.' },
  { unitId: 'chem-inorg', question: 'Which gas is produced when zinc reacts with dilute H₂SO₄?', options: ['O₂', 'SO₂', 'H₂', 'H₂S'], answer: 2, explanation: 'Zn + H₂SO₄ (dil) → ZnSO₄ + H₂↑.' },
  { unitId: 'chem-org', question: 'The IUPAC name of CH₃–CHO is:', options: ['Methanal', 'Ethanal', 'Ethanol', 'Ethanoic acid'], answer: 1, explanation: 'Two-carbon aldehyde ⇒ ethanal (acetaldehyde).' },
  { unitId: 'chem-org', question: 'Grignard reagent has the general formula:', options: ['RMgX', 'R₂Mg', 'RLi', 'R₂CuLi'], answer: 0, explanation: 'Alkyl/aryl magnesium halide, prepared from RX and Mg in dry ether.' },
  { unitId: 'chem-appl', question: 'The Haber process manufactures:', options: ['Sulphuric acid', 'Nitric acid', 'Ammonia', 'Sodium carbonate'], answer: 2, explanation: 'N₂ + 3H₂ ⇌ 2NH₃ over an iron catalyst (Contact → H₂SO₄, Ostwald → HNO₃, Solvay → Na₂CO₃).' },
  { unitId: 'chem-anal', question: 'Phenolphthalein in basic solution is:', options: ['Colourless', 'Pink', 'Yellow', 'Blue'], answer: 1, explanation: 'Phenolphthalein is colourless in acid and pink in base (range ~8.2–10).' },

  // Zoology
  { unitId: 'zoo-evo', question: 'Miller–Urey experiment supported the origin of life through:', options: ['Special creation', 'Chemical evolution', 'Panspermia', 'Spontaneous generation'], answer: 1, explanation: 'Electric discharges through CH₄, NH₃, H₂ and water vapour produced amino acids.' },
  { unitId: 'zoo-tis', question: 'Which tissue lines the inner surface of blood vessels?', options: ['Cuboidal epithelium', 'Squamous endothelium', 'Ciliated columnar epithelium', 'Transitional epithelium'], answer: 1, explanation: 'Blood vessels are lined by simple squamous epithelium called endothelium.' },
  { unitId: 'zoo-sel', question: 'The infective stage of Plasmodium for humans is:', options: ['Merozoite', 'Sporozoite', 'Gametocyte', 'Trophozoite'], answer: 1, explanation: 'Sporozoites are injected by the female Anopheles mosquito during biting.' },
  { unitId: 'zoo-hum', question: 'The pacemaker of the human heart is the:', options: ['AV node', 'SA node', 'Bundle of His', 'Purkinje fibres'], answer: 1, explanation: 'The sinoatrial node in the right atrium initiates each heartbeat.' },
  { unitId: 'zoo-hum', question: 'The universal donor blood group is:', options: ['A', 'B', 'AB', 'O'], answer: 3, explanation: 'O has no A or B antigens on RBCs (O negative is the ideal universal donor).' },
  { unitId: 'zoo-hum', question: 'Functional unit of the kidney is:', options: ['Neuron', 'Nephron', 'Alveolus', 'Villus'], answer: 1, explanation: 'Each kidney has about one million nephrons that filter blood and form urine.' },
  { unitId: 'zoo-imm', question: 'BCG vaccine is given against:', options: ['Typhoid', 'Tuberculosis', 'Cholera', 'Hepatitis B'], answer: 1, explanation: 'Bacille Calmette–Guérin is a live attenuated vaccine against TB.' },

  // Botany
  { unitId: 'bot-comp', question: 'Enzymes are chemically mostly:', options: ['Lipids', 'Carbohydrates', 'Proteins', 'Nucleic acids'], answer: 2, explanation: 'Most enzymes are globular proteins (ribozymes are rare RNA exceptions).' },
  { unitId: 'bot-div', question: 'The five-kingdom classification was proposed by:', options: ['Linnaeus', 'Whittaker', 'Haeckel', 'Woese'], answer: 1, explanation: 'R.H. Whittaker (1969): Monera, Protista, Fungi, Plantae, Animalia.' },
  { unitId: 'bot-cell', question: 'Crossing over occurs during which stage of meiosis I?', options: ['Leptotene', 'Zygotene', 'Pachytene', 'Diplotene'], answer: 2, explanation: 'Crossing over between non-sister chromatids happens at pachytene; chiasmata become visible at diplotene.' },
  { unitId: 'bot-gen', question: 'The phenotypic ratio of a Mendelian dihybrid cross (F₂) is:', options: ['3:1', '1:2:1', '9:3:3:1', '1:1:1:1'], answer: 2, explanation: 'Independent assortment of two gene pairs gives 9:3:3:1.' },
  { unitId: 'bot-gen', question: 'Down syndrome is caused by trisomy of chromosome:', options: ['13', '18', '21', 'X'], answer: 2, explanation: 'Trisomy 21; trisomy 18 is Edwards, trisomy 13 is Patau syndrome.' },
  { unitId: 'bot-phys', question: 'The first stable product of C₄ photosynthesis is:', options: ['3-PGA', 'Oxaloacetic acid', 'RuBP', 'Malic acid'], answer: 1, explanation: 'PEP carboxylase fixes CO₂ into the 4-carbon oxaloacetic acid (OAA).' },
  { unitId: 'bot-appl', question: 'Growing a whole plant from a single cell demonstrates:', options: ['Totipotency', 'Polyploidy', 'Apomixis', 'Parthenocarpy'], answer: 0, explanation: 'Totipotency is the basis of plant tissue culture.' },

  // MAT
  { unitId: 'mat-num', question: 'Next number in the series: 2, 6, 12, 20, 30, ?', options: ['40', '42', '44', '36'], answer: 1, explanation: 'Differences are 4, 6, 8, 10, 12 ⇒ 30 + 12 = 42 (also n(n+1)).' },
  { unitId: 'mat-num', question: 'If each side of a square is increased by 10%, its area increases by:', options: ['10%', '20%', '21%', '25%'], answer: 2, explanation: '(1.1)² = 1.21 ⇒ 21% increase.' },
  { unitId: 'mat-verbal', question: 'Doctor : Hospital :: Teacher : ?', options: ['Student', 'School', 'Book', 'Class test'], answer: 1, explanation: 'Workplace relationship: a doctor works in a hospital, a teacher in a school.' },
  { unitId: 'mat-logic', question: 'Next in the series: A, C, F, J, O, ?', options: ['T', 'U', 'S', 'V'], answer: 1, explanation: 'Gaps of +2, +3, +4, +5, +6: O (15) + 6 = U (21).' },
  { unitId: 'mat-spatial', question: 'A man walks 3 km north, then 4 km east. How far is he from the start?', options: ['7 km', '5 km', '1 km', '6 km'], answer: 1, explanation: 'Right-triangle distance: √(3² + 4²) = 5 km.' },
];
