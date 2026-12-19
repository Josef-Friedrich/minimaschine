package MODEL.PSEUDOCODE;

class TypGanzzahl extends TypenBeschreibung {
   @Override
   TypenBeschreibung.Typ TypGeben() {
      return TypenBeschreibung.Typ.ganzzahl;
   }

   @Override
   int SpeicherbedarfGeben() {
      return 1;
   }

   @Override
   boolean TypIstGleich(TypenBeschreibung var1) {
      return var1.TypGeben() == TypenBeschreibung.Typ.ganzzahl;
   }
}
