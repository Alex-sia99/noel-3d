/** Règle la qualité sur la fluidité réelle : niveau 0 = la plus belle, `pires` = la plus légère.
 *  - la page rame : on descend d'un cran ; elle respire depuis 4 s : on remonte, en attendant plus longtemps après chaque échec ;
 *  - descendre ne change rien et le processeur dort : l'écran est bridé (économie d'énergie à 30 images/s), on rend la belle qualité. */
export class Cadence {
  constructor(pires) { this.pires = pires; this.n = 0; this.moy = 0.016; this.travail = 0.003; this.seuil = 0.0235; this.vains = 0; this.echecs = 0; this.avant = 0; this.monte = false; this.bride = false; this.depuis = null; }
  /** dt = durée de l'image (s), travail = temps passé à la calculer (s) ; vrai quand le niveau change */
  tic(dt, travail, now) {
    if (!(dt > 0)) return false; this.depuis ??= now; this.moy += (Math.min(dt, 0.1) - this.moy) * 0.05; this.travail += (travail - this.travail) * 0.05; const age = now - this.depuis; if (age < 1400) return false;
    if (this.moy > this.seuil) {
      this.vains = this.avant && this.moy > this.avant * 0.92 ? this.vains + 1 : 0; this.avant = this.moy; this.depuis = now; if (this.monte && age < 6000) this.echecs++; this.monte = false;
      if (this.vains >= 2 && this.travail < 0.012 && this.moy > 0.03 && this.moy < 0.037 && !this.bride) { this.bride = true; this.seuil = 0.0395; this.avant = 0; this.vains = 0; const c = this.n > 0; this.n = 0; return c; }
      if (this.n < this.pires) { this.n++; return true; } return false;
    }
    if (this.n > 0 && age > 4000 * 3 ** Math.min(3, this.echecs) && this.moy < this.seuil * 0.78) { this.n--; this.monte = true; this.avant = 0; this.depuis = now; return true; }
    return false;
  }
}
