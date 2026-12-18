package MODEL.MINISPRACHE;

class AblageStackHilf extends AblageStack {
   AblageStackHilf(StackVerwaltung var1, boolean var2, int var3) {
      super(var1, var1.OffsetFürNeueVariableGeben(1), var2, var3);
   }

   @Override
   void AblageFreigeben(AssemblerText var1) {
      var1.BefehlEintragen(null, "REL", "$1");
      this.stack.Inkrementieren();
   }
}
