// MECEE-BL (CEE) Group 1 syllabus — MBBS, BDS, BSc Nursing, BASLP, B.Perfusion.
// Source: Medical Education Commission (MEC), Nepal — official MECEE-BL syllabus.
// 200 questions: Zoology 40, Botany 40, Chemistry 50, Physics 50, MAT 20. −0.25 per wrong answer.

const subjects = [
  { id: 'physics', name: 'Physics', questions: 50, color: '#2563eb', icon: '⚛' },
  { id: 'chemistry', name: 'Chemistry', questions: 50, color: '#d97706', icon: '⚗' },
  { id: 'zoology', name: 'Biology — Zoology', questions: 40, color: '#dc2626', icon: '🫀' },
  { id: 'botany', name: 'Biology — Botany', questions: 40, color: '#16a34a', icon: '🌿' },
  { id: 'mat', name: 'Mental Agility Test (MAT)', questions: 20, color: '#7c3aed', icon: '🧩' },
];

const units = [
  // ---------------- PHYSICS (50) ----------------
  { id: 'phy-mech', subject: 'physics', name: 'Mechanics', questions: 10, topics: [
    'Physical quantities, units, dimensions & measurement errors', 'Vectors: addition, resolution, dot & cross product',
    'Kinematics: equations of motion, projectile motion', 'Dynamics: Newton\'s laws, momentum & impulse, friction',
    'Work, energy & power; collisions', 'Rotational dynamics: torque, moment of inertia, angular momentum',
    'Circular motion & centripetal force', 'Periodic motion & Simple Harmonic Motion (SHM)',
    'Gravitation: Kepler\'s laws, g variation, satellites, escape velocity', 'Elasticity: stress, strain, Young\'s modulus',
    'Fluid statics: pressure, Pascal, Archimedes', 'Surface tension & viscosity (Stokes\' law, Bernoulli)',
  ]},
  { id: 'phy-heat', subject: 'physics', name: 'Heat and Thermodynamics', questions: 7, topics: [
    'Heat, temperature & thermometers', 'Thermal expansion of solids, liquids & gases',
    'Quantity of heat: specific heat capacity, calorimetry', 'Change of phase & latent heat',
    'Transfer of heat: conduction, convection, radiation', 'Ideal gas laws & kinetic theory of gases',
    'First law of thermodynamics; molar heat capacities', 'Second law; heat engines, refrigerators & entropy',
  ]},
  { id: 'phy-wave', subject: 'physics', name: 'Waves and Optics', questions: 8, topics: [
    'Wave motion: progressive & stationary waves', 'Sound: speed, beats, vibrations in strings & air columns',
    'Doppler effect; intensity & loudness', 'Reflection at plane & curved mirrors',
    'Refraction: lenses, total internal reflection, prism', 'Dispersion & optical instruments',
    'Interference: Young\'s double slit experiment', 'Diffraction & resolving power', 'Polarization: Brewster\'s & Malus\' law',
  ]},
  { id: 'phy-elec', subject: 'physics', name: 'Current Electricity and Magnetism', questions: 9, topics: [
    'Ohm\'s law, resistivity, Joule\'s law of heating', 'Electrical circuits & Kirchhoff\'s laws',
    'Wheatstone bridge, metre bridge, potentiometer', 'Galvanometer, ammeter & voltmeter conversion',
    'Thermoelectric effects (Seebeck, Peltier)', 'Alternating current: RMS, LCR circuits, resonance',
    'Rectification', 'Magnetic field: Biot–Savart, Ampere\'s law, force on conductors', 'Hall effect',
    'Magnetic properties of materials', 'Electromagnetic induction: Faraday, Lenz, self & mutual inductance, transformer',
  ]},
  { id: 'phy-estat', subject: 'physics', name: 'Electrostatics and Capacitors', questions: 4, topics: [
    'Electric charge & Coulomb\'s law', 'Electric field & Gauss\'s law',
    'Electric potential & potential energy', 'Capacitors: combinations, energy stored, dielectrics',
  ]},
  { id: 'phy-modern', subject: 'physics', name: 'Modern Physics', questions: 12, topics: [
    'Electrons: Millikan\'s oil drop, J.J. Thomson e/m', 'Photons & photoelectric effect (Einstein\'s equation)',
    'Bohr\'s model of hydrogen atom & spectral series', 'de Broglie waves & uncertainty principle',
    'X-rays & Bragg\'s law', 'Nucleus: mass defect, binding energy, fission & fusion',
    'Radioactivity: decay law, half-life, mean life', 'Semiconductors: p-n junction diode, transistor',
    'Logic gates', 'Particle physics & cosmology (quarks, Big Bang)',
  ]},

  // ---------------- CHEMISTRY (50) ----------------
  { id: 'chem-phys', subject: 'chemistry', name: 'Physical Chemistry', questions: 17, topics: [
    'Basic concepts: mole concept & stoichiometry', 'Atomic structure & quantum numbers',
    'Periodic classification & periodic trends', 'Chemical bonding & shapes of molecules (VSEPR, hybridization)',
    'Oxidation & reduction; balancing redox equations', 'States of matter: gaseous, liquid & solid',
    'Chemical equilibrium (Kc, Kp, Le Chatelier)', 'Concentration units & volumetric analysis',
    'Ionic equilibrium: acids, bases, pH, buffers, solubility product', 'Chemical kinetics: rate law, order, activation energy',
    'Electrochemistry: electrode potential, Nernst equation, electrolysis', 'Chemical thermodynamics: enthalpy, entropy, Gibbs energy',
    'Nuclear chemistry',
  ]},
  { id: 'chem-inorg', subject: 'chemistry', name: 'Inorganic Chemistry', questions: 10, topics: [
    'Hydrogen & its compounds', 'Oxygen, oxides & ozone', 'Nitrogen & its compounds (ammonia, nitric acid)',
    'Halogens & hydrogen halides', 'Carbon & its compounds', 'Sulphur & its compounds (H₂S, H₂SO₄)',
    'Metals & metallurgy: general principles', 'Alkali & alkaline earth metals',
    'Transition metals & complex ions (coordination compounds)', 'Extraction of Cu, Zn, Hg, Ag, Fe; corrosion; steel making',
    'Bio-inorganic chemistry: essential ions, Na⁺/K⁺ pump, toxic metals',
  ]},
  { id: 'chem-org', subject: 'chemistry', name: 'Organic Chemistry', questions: 17, topics: [
    'Fundamentals: hybridization, nomenclature (IUPAC)', 'Isomerism: structural & stereoisomerism',
    'Bond fission, reactive intermediates, electronic effects', 'Alkanes, alkenes & alkynes; petroleum refining',
    'Aromatic hydrocarbons (benzene)', 'Haloalkanes & haloarenes', 'Alcohols & phenols', 'Ethers',
    'Aldehydes & ketones', 'Carboxylic acids & their derivatives', 'Nitro compounds', 'Amines',
    'Organometallic compounds (Grignard reagent)',
  ]},
  { id: 'chem-appl', subject: 'chemistry', name: 'Applied Chemistry', questions: 3, topics: [
    'Industrial processes: Haber, Ostwald, Contact, Solvay', 'Chemistry of cement, glass, paper, sugar, soaps & detergents',
    'Polymers, dyes & drugs', 'Pesticides & fertilizers', 'Colloids & radioisotopes',
  ]},
  { id: 'chem-anal', subject: 'chemistry', name: 'Analytical Chemistry', questions: 3, topics: [
    'Qualitative analysis of acid & basic radicals', 'Detection of elements (Lassaigne\'s test) & functional groups',
    'Tests for carbohydrates, proteins & fats', 'Separation & purification techniques (chromatography etc.)',
    'Titration types & indicators',
  ]},

  // ---------------- ZOOLOGY (40) ----------------
  { id: 'zoo-evo', subject: 'zoology', name: 'Evolutionary Biology', questions: 3, topics: [
    'Origin of life: theories & Miller–Urey experiment', 'Evidences of organic evolution',
    'Lamarckism, Darwinism & Neo-Darwinism', 'Human evolution',
  ]},
  { id: 'zoo-div', subject: 'zoology', name: 'Animal Diversity and Classification', questions: 4, topics: [
    'Protozoa & Porifera', 'Coelenterata (Cnidaria) & Platyhelminthes', 'Aschelminthes & Annelida',
    'Arthropoda, Mollusca & Echinodermata', 'Chordata: Pisces, Amphibia, Reptilia, Aves, Mammalia',
  ]},
  { id: 'zoo-tis', subject: 'zoology', name: 'Animal Tissues and Histology', questions: 4, topics: [
    'Epithelial tissue', 'Connective tissue (incl. blood, bone, cartilage)', 'Muscular tissue', 'Nervous tissue',
  ]},
  { id: 'zoo-sel', subject: 'zoology', name: 'Study of Selected Animals', questions: 6, topics: [
    'Plasmodium: structure, life cycle & types of malaria', 'Earthworm: morphology & body systems',
    'Earthworm: physiology & economic importance', 'Frog: morphology & body systems', 'Frog: physiology',
  ]},
  { id: 'zoo-hum', subject: 'zoology', name: 'Human Biology and Physiology', questions: 15, topics: [
    'Digestive system & physiology of digestion', 'Respiratory system & gas exchange',
    'Circulatory system: heart & cardiac cycle', 'Blood groups, blood pressure & cardiovascular disorders',
    'Excretory system & renal disorders', 'Nervous system & nerve impulse transmission',
    'Sense organs: eye & ear', 'Endocrine glands, hormones & disorders',
    'Reproductive system: gametogenesis', 'Menstrual & ovarian cycles; fertilization',
  ]},
  { id: 'zoo-imm', subject: 'zoology', name: 'Microbial Diseases and Immunology', questions: 4, topics: [
    'Typhoid, tuberculosis & cholera', 'HIV/AIDS, influenza & hepatitis', 'Candidiasis',
    'Innate & acquired immunity', 'Antigens, antibodies & vaccines',
  ]},
  { id: 'zoo-med', subject: 'zoology', name: 'Medical Technology and Applied Biology', questions: 2, topics: [
    'Tissue & organ transplantation', 'IVF, amniocentesis & transgenic animals',
    'Microbes in dairy & beverages', 'Water & sewage treatment; biocontrol agents',
  ]},
  { id: 'zoo-env', subject: 'zoology', name: 'Biota, Environment and Conservation', questions: 2, topics: [
    'Animal behaviour: reflexes, taxis, migration', 'Pollution: air, water, soil & pesticides',
    'Animal adaptations: aquatic, terrestrial, volant', 'Biodiversity, protected areas, hotspots & Ramsar sites',
    'IUCN categories & endangered species of Nepal',
  ]},

  // ---------------- BOTANY (40) ----------------
  { id: 'bot-comp', subject: 'botany', name: 'Basic Components of Life', questions: 2, topics: [
    'Carbohydrates & lipids', 'Proteins & minerals', 'Enzymes: properties & mechanism',
  ]},
  { id: 'bot-div', subject: 'botany', name: 'Biodiversity', questions: 9, topics: [
    'Classification systems (2-kingdom, 5-kingdom, 3-domain) & binomial nomenclature', 'Viruses',
    'Bacteria & cyanobacteria', 'Fungi & lichens', 'Algae', 'Bryophytes', 'Pteridophytes', 'Gymnosperms (Pinus)',
    'Angiosperms: morphology, floral formula & diagrams', 'Families: Brassicaceae, Solanaceae, Fabaceae, Liliaceae',
    'Economic importance & medicinal plants of Nepal',
  ]},
  { id: 'bot-eco', subject: 'botany', name: 'Ecology and Vegetation', questions: 4, topics: [
    'Ecosystem: pond & forest', 'Biotic interactions', 'Biogeochemical cycles: carbon & nitrogen',
    'Greenhouse effect, acid rain, ozone depletion & climate change', 'Forest types of Nepal & biological invasion',
    'Ecological succession: hydrosere & xerosere',
  ]},
  { id: 'bot-cell', subject: 'botany', name: 'Cell Biology', questions: 5, topics: [
    'Prokaryotic vs eukaryotic cells & cell theory', 'Cell organelles & inclusions',
    'Cell cycle', 'Amitosis & mitosis', 'Meiosis',
  ]},
  { id: 'bot-gen', subject: 'botany', name: 'Genetics', questions: 6, topics: [
    'DNA & RNA: structure, replication', 'Central dogma & genetic code', 'Mendel\'s laws of inheritance',
    'Incomplete dominance & co-dominance', 'Linkage & crossing over', 'Sex-linked inheritance',
    'Gene & chromosomal mutations; polyploidy', 'Genetic disorders: Down, Turner, Klinefelter, Edwards, albinism, haemophilia',
  ]},
  { id: 'bot-anat', subject: 'botany', name: 'Plant Anatomy', questions: 3, topics: [
    'Plant tissues: meristematic & permanent', 'Types of vascular bundles', 'Anatomy of monocot & dicot root, stem, leaf',
  ]},
  { id: 'bot-phys', subject: 'botany', name: 'Plant Physiology', questions: 6, topics: [
    'Diffusion, osmosis & water potential', 'Transpiration, ascent of sap, guttation & wilting',
    'Photosynthesis: pigments, photosystems, light reaction', 'Dark reaction: C₃, C₄ pathways & photorespiration',
    'Respiration: glycolysis, Krebs cycle, ETS; aerobic vs anaerobic', 'Plant growth regulators',
    'Seed germination & dormancy',
  ]},
  { id: 'bot-dev', subject: 'botany', name: 'Developmental Botany', questions: 2, topics: [
    'Asexual reproduction', 'Sporogenesis & gametogenesis', 'Pollination & fertilization',
    'Development of monocot & dicot embryo; endosperm types',
  ]},
  { id: 'bot-appl', subject: 'botany', name: 'Applied Botany', questions: 3, topics: [
    'Plant tissue culture', 'Genetic engineering & recombinant DNA', 'Biofertilizers & green manure',
    'Plant breeding', 'Bioengineering, food safety & security',
  ]},

  // ---------------- MAT (20) ----------------
  { id: 'mat-verbal', subject: 'mat', name: 'Verbal Reasoning', questions: 5, topics: [
    'Analogy', 'Classification (odd one out)', 'Coding–decoding', 'Blood relations & direction sense',
  ]},
  { id: 'mat-num', subject: 'mat', name: 'Numerical Reasoning', questions: 5, topics: [
    'Number series', 'Percentage, ratio & averages', 'Area & mensuration problems', 'Arithmetic word problems',
  ]},
  { id: 'mat-logic', subject: 'mat', name: 'Logical Sequencing', questions: 5, topics: [
    'Letter & alphanumeric series', 'Ordering & ranking', 'Statements & conclusions', 'Seating arrangement',
  ]},
  { id: 'mat-spatial', subject: 'mat', name: 'Spatial Relation / Abstract Reasoning', questions: 5, topics: [
    'Figure series & pattern completion', 'Mirror & water images', 'Paper folding & cutting', 'Cubes, dice & 2D-to-3D nets',
  ]},
];

module.exports = { subjects, units };
