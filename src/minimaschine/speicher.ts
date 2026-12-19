/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Speicher.js
 */

/**
 * Receives notifications when a memory word changes.
 */
export interface SpeicherBeobachter {
  /**
   * Reports the address of the memory word that changed.
   */
  SpeicherGeändertMelden(adresse: number): void
}

/**
 * Stores the machine's 65,536 signed 16-bit words and notifies observers.
 */
export class Speicher {
  declare speicher: number[]

  declare beobachter: SpeicherBeobachter[]

  declare geändert: number

  /**
   * Creates and clears the machine memory.
   */
  constructor() {
    this.speicher = []
    this.beobachter = []
    this.geändert = -1
    this.SpeicherLöschen()
  }

  /**
   * Registers an observer for memory change notifications.
   */
  Registrieren(beobachter: SpeicherBeobachter): void {
    this.beobachter.push(beobachter)
  }

  /**
   * Notifies every registered observer about the most recent changed address.
   */
  Melden(): void {
    for (const b of this.beobachter) {
      b.SpeicherGeändertMelden(this.geändert)
    }
  }

  /**
   * Clears memory and restores the reserved words at the top of the address
   * space.
   */
  SpeicherLöschen(): void {
    for (let i = 0; i < 65536; i++) {
      this.speicher[i] = 0
    }
    this.speicher[65535] = -1
    this.speicher[65534] = -1
    this.geändert = -1
    this.Melden()
  }

  /**
   * Writes a signed or unsigned 16-bit value to the given address.
   */
  WortSetzen(adresse: number, wert: number): void {
    if (wert > 32767) {
      wert -= 65536
    }
    if (adresse < 0) {
      adresse += 65536
    }
    this.speicher[adresse] = wert
    this.geändert = adresse
    this.Melden()
  }

  /**
   * Reads a memory word as an unsigned 16-bit value.
   */
  WortOhneVorzeichenGeben(adresse: number): number {
    let wert = this.WortMitVorzeichenGeben(adresse)
    if (wert < 0) {
      wert += 65536
    }
    return wert
  }

  /**
   * Reads a memory word as a signed 16-bit value.
   */
  WortMitVorzeichenGeben(adresse: number): number {
    if (adresse < 0) {
      adresse += 65536
    }
    return this.speicher[adresse]
  }

  /**
   * Returns the shared machine memory instance.
   */
  static SpeicherGeben(): Speicher {
    return derSpeicher
  }
}

/**
 * Shared memory instance used by the machine.
 */
export const derSpeicher = new Speicher()
