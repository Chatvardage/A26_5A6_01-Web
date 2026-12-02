export type Bloc =
  | { type: 'p'; texte: string }
  | { type: 'h3'; texte: string }
  | { type: 'ol' | 'ul'; items: string[] }
  | { type: 'roles'; items: { terme: string; definition: string }[] }
  | { type: 'faq'; items: { question: string; reponse: string }[] }
  | { type: 'versions' };

export interface SectionGuide {
  id: string;
  sommaire: string;
  titre: string;
  blocs: Bloc[];
}

export interface Textes {
  pages: {
    titreTelechargement: string;
    descriptionTelechargement: string;
    titreGuide: string;
    descriptionGuide: string;
  };
  commun: {
    allerAuContenu: string;
    navigation: string;
    ouvrirNavigateur: string;
    telechargements: string;
    guide: string;
    langue: string;
    demo: string;
  };
  pied: {
    probleme: string;
    consulterGuide: string;
    miseAJour: string;
  };
  accueil: {
    titre: string;
    chapeau: string;
    versionDetectee: string;
    bientot: string;
    indisponible: string;
    points: string[];
  };
  liste: {
    chargement: string;
    erreur: string;
    aucune: string;
  };
  carte: {
    recommande: string;
    version: string;
    publiee: string;
    architecture: string;
    taille: string;
    versionMinimale: string;
    empreinte: string;
    instructions: string;
    aSavoir: string;
  };
  boutons: {
    telecharger: string;
    telechargerVersion: string;
    pourPlateforme: string;
    bientotSur: string;
  };
  installation: Record<string, string>;
  guide: {
    titre: string;
    chapeau: string;
    bouton: string;
    sommaire: string;
    carte: string;
    version: string;
    bientot: string;
    erreur: string;
    sections: SectionGuide[];
  };
}
