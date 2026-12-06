// Petites fonctions d'affichage partagées par les pages

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";

export const STATUT_MATERIEL = {
  disponible: "Disponible",
  loue: "Loué",
  maintenance: "En maintenance",
};

export const STATUT_RESERVATION = {
  en_attente: "En attente",
  confirmee: "Confirmée",
  terminee: "Terminée",
  annulee: "Annulée",
};

export const ACTION_USAGE = {
  sortie: "Sortie",
  retour: "Retour",
  panne: "Panne",
  maintenance: "Maintenance",
};

// Transforme un objet { valeur: libellé } en options pour un <select> ou le FormBuilder
export const toOptions = (labels) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
