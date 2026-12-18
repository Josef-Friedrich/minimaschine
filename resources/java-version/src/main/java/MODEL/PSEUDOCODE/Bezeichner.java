package MODEL.PSEUDOCODE;

class Bezeichner {
   private String name;
   private Bezeichner.Bezeichnerart art;
   private TypenBeschreibung typ;

   Bezeichner(String var1, Bezeichner.Bezeichnerart var2, TypenBeschreibung var3) {
      this.name = var1;
      this.art = var2;
      this.typ = var3;
   }

   Bezeichner.Bezeichnerart ArtGeben() {
      return this.art;
   }

   String NamenGeben() {
      return this.name;
   }

   TypenBeschreibung TypGeben() {
      return this.typ;
   }

   enum Bezeichnerart {
      konstante,
      variable,
      typ,
      methode;
   }
}
