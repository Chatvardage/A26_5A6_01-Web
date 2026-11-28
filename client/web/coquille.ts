import { demarrer } from 'virtual:chatvardage-principal';
import './coquille.css';

const cadre = document.getElementById('cadre-application');
if (!(cadre instanceof HTMLIFrameElement)) throw new Error('Cadre de l’application introuvable');

demarrer(cadre);
