package MODEL.PSEUDOCODE;

class TypWahrheitswert extends TypenBeschreibung {
   @Override
   TypenBeschreibung.Typ TypGeben() {
      return TypenBeschreibung.Typ.wahrheitswert;
   }

   @Override
   int SpeicherbedarfGeben() {
      return 1;
   }

   @Override
   boolean TypIstGleich(TypenBeschreibung var1) {
      return var1.TypGeben() == TypenBeschreibung.Typ.wahrheitswert;
   }
}
