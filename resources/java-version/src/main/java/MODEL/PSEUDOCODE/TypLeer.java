package MODEL.PSEUDOCODE;

class TypLeer extends TypenBeschreibung {
   @Override
   TypenBeschreibung.Typ TypGeben() {
      return TypenBeschreibung.Typ.leer;
   }

   @Override
   int SpeicherbedarfGeben() {
      return 0;
   }

   @Override
   boolean TypIstGleich(TypenBeschreibung var1) {
      return var1.TypGeben() == TypenBeschreibung.Typ.leer;
   }
}
