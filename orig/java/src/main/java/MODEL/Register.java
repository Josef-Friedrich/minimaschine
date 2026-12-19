package MODEL;

class Register {
   private int wert = 0;

   int WertGeben() {
      return this.wert;
   }

   void WertSetzen(int var1) {
      while (var1 >= 32768) {
         var1 -= 65536;
      }

      while (var1 < -32768) {
         var1 += 65536;
      }

      this.wert = var1;
   }

   void Inkrementieren(int var1) {
      this.wert += var1;
      if (this.wert > 32767) {
         this.wert -= 65536;
      }
   }

   void Dekrementieren(int var1) {
      this.wert -= var1;
      if (this.wert < -32268) {
         this.wert += 65536;
      }
   }
}
