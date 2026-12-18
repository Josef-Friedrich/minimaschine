package MODEL.PSEUDOCODE;

abstract class Attribut {
   protected CodeAblage t;
   protected TypenBeschreibung typ;

   Attribut(CodeAblage var1, TypenBeschreibung var2) {
      this.t = var1;
      this.typ = var2;
   }

   abstract void Laden();

   abstract void Operation(String var1);

   abstract void AdresseLaden(boolean var1);

   TypenBeschreibung TypGeben() {
      return this.typ;
   }
}
