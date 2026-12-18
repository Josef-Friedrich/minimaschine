package MODEL.PSEUDOCODE;

class AttributGeladen extends Attribut {
   AttributGeladen(CodeAblage var1, TypenBeschreibung var2) {
      super(var1, var2);
   }

   @Override
   void Laden() {
   }

   @Override
   void Operation(String var1) {
      this.t.BefehlEintragen(var1 + "ill", null);
   }

   @Override
   void AdresseLaden(boolean var1) {
      this.t.BefehlEintragen("ill", null);
   }
}
