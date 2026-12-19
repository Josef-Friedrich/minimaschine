package MODEL.PSEUDOCODE;

abstract class TypenBeschreibung {
   abstract TypenBeschreibung.Typ TypGeben();

   abstract int SpeicherbedarfGeben();

   abstract boolean TypIstGleich(TypenBeschreibung var1);

   enum Typ {
      ganzzahl,
      wahrheitswert,
      feld,
      leer;
   }
}
