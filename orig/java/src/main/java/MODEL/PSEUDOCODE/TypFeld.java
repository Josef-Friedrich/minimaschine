package MODEL.PSEUDOCODE;

class TypFeld extends TypenBeschreibung {
   private int anzahl;
   private TypenBeschreibung elementTyp;

   TypFeld(int var1, TypenBeschreibung var2) {
      this.anzahl = var1;
      this.elementTyp = var2;
   }

   @Override
   TypenBeschreibung.Typ TypGeben() {
      return TypenBeschreibung.Typ.feld;
   }

   @Override
   int SpeicherbedarfGeben() {
      return this.anzahl;
   }

   TypenBeschreibung ElementTypGeben() {
      return this.elementTyp;
   }

   @Override
   boolean TypIstGleich(TypenBeschreibung var1) {
      if (var1.TypGeben() != TypenBeschreibung.Typ.feld) {
         return false;
      }

      TypFeld var2 = (TypFeld)var1;
      return this.elementTyp.TypIstGleich(var2.ElementTypGeben()) && this.SpeicherbedarfGeben() == var2.SpeicherbedarfGeben();
   }
}
