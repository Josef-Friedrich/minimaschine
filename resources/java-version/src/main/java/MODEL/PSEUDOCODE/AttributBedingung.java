package MODEL.PSEUDOCODE;

import java.util.ArrayList;

class AttributBedingung extends Attribut {
   private ArrayList<Integer> wahr = new ArrayList<>();
   private ArrayList<Integer> falsch = new ArrayList<>();
   private int codeindex;

   AttributBedingung(CodeAblage var1, int var2) {
      super(var1, new TypWahrheitswert());
      this.codeindex = var2;
   }

   @Override
   void Laden() {
      this.SprüngeFixieren(this.wahr);
      this.t.SprungInvertieren(this.codeindex);
      this.falsch.add(this.codeindex);
      this.t.BefehlEintragen("LOADI", "1");
      this.t.BefehlEintragen("JMP", "M$");
      int var1 = this.t.CodepositionGeben();
      this.SprüngeFixieren(this.falsch);
      this.t.BefehlEintragen("LOADI", "0");
      int var2 = this.t.MarkennummerGeben();
      this.t.MarkeEintragen("M$" + var2);
      this.t.AdressteilSetzen(var1, "M$" + var2);
   }

   @Override
   void Operation(String var1) {
      this.t.BefehlEintragen(var1 + "ill", null);
   }

   @Override
   void AdresseLaden(boolean var1) {
      this.t.BefehlEintragen("ill", null);
   }

   ArrayList<Integer> SprunglisteFixierenundGeben(boolean var1) {
      if (var1) {
         this.SprüngeFixieren(this.wahr);
         this.t.SprungInvertieren(this.codeindex);
         this.falsch.add(this.codeindex);
         return this.falsch;
      } else {
         this.SprüngeFixieren(this.falsch);
         this.wahr.add(this.codeindex);
         return this.wahr;
      }
   }

   void SprüngeAnfügen(boolean var1, ArrayList<Integer> var2) {
      if (var1) {
         this.wahr.addAll(var2);
      } else {
         this.falsch.addAll(var2);
      }
   }

   void SprüngeFixieren(ArrayList<Integer> var1) {
      int var2 = this.t.MarkennummerGeben();

      for (Integer var4 : var1) {
         this.t.AdressteilSetzen(var4, "M$" + var2);
      }

      this.t.MarkeEintragen("M$" + var2);
   }

   void SprüngeVertauschen() {
      ArrayList var1 = this.wahr;
      this.wahr = this.falsch;
      this.falsch = var1;
      this.t.SprungInvertieren(this.codeindex);
   }

   void SprüngeFixierenAnMarke(ArrayList<Integer> var1, int var2) {
      for (Integer var4 : var1) {
         this.t.AdressteilSetzen(var4, "M$" + var2);
      }
   }

   static AttributBedingung BedingungErzeugen(Attribut var0, CodeAblage var1) {
      if (var0 instanceof AttributBedingung) {
         return (AttributBedingung)var0;
      }

      if (var0 instanceof AttributKonstante) {
         if (((AttributKonstante)var0).Werteben() > 0) {
            var1.BefehlEintragen("JMP", "M$");
         } else {
            var1.BefehlEintragen("NOP", "M$");
         }

         return new AttributBedingung(var1, var1.CodepositionGeben());
      } else {
         var0.Laden();
         var1.BefehlEintragen("JMPNZ", "M$");
         return new AttributBedingung(var1, var1.CodepositionGeben());
      }
   }
}
