import MODEL.Cpu;

class Minimaschine {
   private Minimaschine(String[] var1) {
      Cpu var2 = Cpu.CpuErzeugen("einfach");
      Cpu var3 = Cpu.CpuErzeugen("detail");
      Kontrolleur var8 = new Kontrolleur(var2, var3);
      CpuAnzeige var4 = new CpuAnzeige(var8);
      CpuAnzeige2 var5 = new CpuAnzeige2(var8);
      CpuAnzeigeErweitert var6 = new CpuAnzeigeErweitert(var8);
      SpeicherAnzeige var7 = new SpeicherAnzeige(var8);
      FensterVerwaltung var9 = new FensterVerwaltung(var4, var5, var6, var7);
      var8.VerwaltungSetzen(var9);
      var2.Registrieren(var4);
      var3.Registrieren(var5);
      var2.Registrieren(var6);
      var2.SpeicherbeobachterSetzen(var7);
      if (!Anzeige.IstMacOS()) {
         for (int var10 = 0; var10 < var1.length; var10++) {
            var8.ÖffnenAusführen(var1[var10]);
         }
      }
   }

   public static void main(String[] var0) {
      new Minimaschine(var0);
   }
}
