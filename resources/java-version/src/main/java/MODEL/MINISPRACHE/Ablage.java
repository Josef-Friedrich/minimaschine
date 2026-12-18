package MODEL.MINISPRACHE;

abstract class Ablage {
   protected StackVerwaltung stack;
   protected int feldlänge;

   Ablage(StackVerwaltung var1, int var2) {
      this.stack = var1;
      this.feldlänge = var2;
   }

   boolean IstFeld() {
      return this.feldlänge >= 0;
   }

   int FeldlängeGeben() {
      return this.feldlänge;
   }

   abstract void Laden(AssemblerText var1);

   abstract void Operation(AssemblerText var1, String var2);

   abstract void AdresseLaden(AssemblerText var1, boolean var2);

   void AblageFreigeben(AssemblerText var1) {
   }

   static Ablage HilfsplatzAnlagen(AssemblerText var0, StackVerwaltung var1, boolean var2) {
      var0.BefehlEintragen(null, "PUSH", null);
      return new AblageStackHilf(var1, var2, -1);
   }

   static Ablage AblageFürVariableGeben(Variable var0, StackVerwaltung var1) {
      if (var0 instanceof Parameter) {
         return new AblageStack(var1, ((Parameter)var0).OffsetGeben(), ((Parameter)var0).IstVarParam(), var0.FeldlängeGeben());
      } else if (var0 instanceof LokaleVariable) {
         return new AblageStack(var1, ((LokaleVariable)var0).OffsetGeben(), false, var0.FeldlängeGeben());
      } else {
         return var0 instanceof GlobaleVariable ? new AblageGlobal(var0.NamenGeben(), var0.FeldlängeGeben()) : null;
      }
   }
}
