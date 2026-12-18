package MODEL.PSEUDOCODE;

class AttributKonstante extends Attribut {
   private int wert;

   AttributKonstante(CodeAblage var1, TypenBeschreibung var2, int var3) {
      super(var1, var2);
      this.wert = var3;
   }

   @Override
   void Laden() {
      this.t.BefehlEintragen("LOADI", this.wert + "");
   }

   @Override
   void Operation(String var1) {
      this.t.BefehlEintragen(var1 + "I", this.wert + "");
   }

   @Override
   void AdresseLaden(boolean var1) {
      this.t.BefehlEintragen("ill", null);
   }

   int Werteben() {
      return this.wert;
   }
}
