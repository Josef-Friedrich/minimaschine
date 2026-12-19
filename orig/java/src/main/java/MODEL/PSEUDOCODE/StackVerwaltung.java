package MODEL.PSEUDOCODE;

class StackVerwaltung {
   private int offset = 0;
   private int lokaleLänge = 0;

   void Dekrementieren() {
      this.offset--;
   }

   void Inkrementieren() {
      this.offset++;
   }

   void Dekrementieren(int var1) {
      this.offset -= var1;
   }

   void Inkrementieren(int var1) {
      this.offset += var1;
   }

   int OffsetGeben() {
      return this.offset;
   }

   void LokalenPlatzBelegen(int var1) {
      this.lokaleLänge = var1;
      this.offset -= var1;
   }

   int LokalenPlatzGeben() {
      return this.lokaleLänge;
   }

   int OffsetFürNeueVariableGeben(int var1) {
      this.offset -= var1;
      return this.offset;
   }
}
