// « marks » : instant (en secondes) où le narrateur commence chaque mot,
// mots séparés par les espaces, la ponctuation isolée (« ? ») restant collée au mot précédent.
// Estimés à partir des pauses de conte.mp3 : à refaire si l’enregistrement change.
const story = [
  {
    "text": "Il était une fois, au-dessus d’un océan de confiture violette, un archipel flottant que l’on appelait le royaume de Ziboulia.",
    "start": 0,
    "marks": [0.13, 0.34, 0.75, 0.96, 1.63, 2.14, 2.31, 2.66, 2.83, 3.34, 4.23, 4.43, 5.05, 5.46, 5.66, 5.87, 6.48, 6.69, 6.89, 7.1]
  },
  {
    "text": "Au détour d’une ruelle, derrière une porte de bois, un marchand gardait des trésors dont personne ne savait très bien quoi faire.",
    "start": 8.9,
    "marks": [8.89, 9.09, 9.48, 9.68, 10.29, 10.65, 10.83, 11.01, 11.19, 12.07, 12.26, 12.63, 13.0, 13.18, 13.55, 13.74, 14.11, 14.3, 14.67, 14.85, 15.04, 15.22]
  },
  {
    "text": "Il avait un flocon de neige de 1987, un entonnoir pour taupes voyageuses, et même une confiture de silence que certains trouvaient trop bruyante.",
    "start": 16.04,
    "marks": [16.04, 16.27, 16.72, 16.95, 17.41, 17.64, 17.87, 18.09, 20.01, 20.33, 21.3, 21.62, 21.95, 22.79, 23.0, 23.2, 23.41, 24.02, 24.23, 24.64, 24.85, 25.26, 25.67, 25.87]
  },
  {
    "text": "Dans son échoppe, on payait en Arkanes, des pièces faites de poussière de rêves.",
    "aside": "arkane-description",
    "start": 26.82,
    "marks": [26.81, 27.01, 27.2, 27.95, 28.17, 28.39, 28.6, 29.41, 29.62, 29.84, 30.05, 30.27, 30.69, 30.91]
  },
  {
    "text": "Mais pour qu’une pièce change de main, il fallait d’abord trouver les mots justes.",
    "start": 32.11,
    "marks": [32.1, 32.3, 32.49, 32.89, 33.08, 33.28, 33.47, 34.35, 34.54, 34.92, 35.3, 35.69, 35.88, 36.07]
  },
  {
    "text": "Aujourd’hui, le marchand vous confie son comptoir.",
    "start": 37.42,
    "marks": [37.42, 38.23, 38.42, 38.8, 38.99, 39.38, 39.57]
  },
  {
    "text": "L’un de vous aura une merveille à vendre.",
    "start": 40.47,
    "marks": [40.46, 40.65, 40.84, 41.04, 41.42, 41.61, 42.0, 42.19]
  },
  {
    "text": "L’autre s’arrêtera devant l’étal, faisant rouler un Arkane entre ses doigts.",
    "start": 42.78,
    "marks": [42.77, 42.94, 43.61, 43.95, 44.49, 44.82, 45.16, 45.33, 45.67, 45.83, 46.0]
  },
  {
    "text": "Deux minutes suffiront-elles pour que la merveille change de mains ?",
    "start": 46.95,
    "marks": [46.95, 47.11, 47.44, 48.1, 48.26, 48.43, 48.59, 48.92, 49.08, 49.25]
  },
  {
    "text": "La clochette tinte.",
    "start": 50.22,
    "marks": [50.21, 50.43, 50.86]
  },
  {
    "text": "Un client vient d’entrer.",
    "start": 55.25,
    "marks": [55.25, 55.46, 55.66, 55.87]
  },
  {
    "text": "À vous de jouer.",
    "start": 57.07,
    "marks": [57.06, 57.2, 57.34, 57.47]
  }
];
