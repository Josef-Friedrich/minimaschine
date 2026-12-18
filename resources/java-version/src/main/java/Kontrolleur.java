import MODEL.Cpu;
import MODEL.FehlerVerwaltung;
import MODEL.SpeicherLesen;
import MODEL.MINISPRACHE.ParserEinfach;
import MODEL.MINISPRACHE.ParserErweitert;

class Kontrolleur implements KontrolleurInterface {
   private Cpu cpu;
   private Cpu cpuEinfach;
   private Cpu cpuDetail;
   private FensterVerwaltung verwaltung;
   private boolean erweitert;

   Kontrolleur(Cpu var1, Cpu var2) {
      this.cpuEinfach = var1;
      this.cpuDetail = var2;
      this.cpu = var2;
      this.verwaltung = null;
      this.erweitert = false;
   }

   void VerwaltungSetzen(FensterVerwaltung var1) {
      this.verwaltung = var1;
      var1.CpuAnzeigeWählen(true, false);
   }

   @Override
   public void CpuDarstellungSetzen(Darstellungsart var1) {
      if (var1 == Darstellungsart.hexadezimal) {
         this.cpuEinfach.HexaSetzen(true);
         this.cpuDetail.HexaSetzen(true);
         this.cpuEinfach.UnsigendSetzen(false);
         this.cpuDetail.UnsigendSetzen(false);
      } else if (var1 == Darstellungsart.natürlicheZahl) {
         this.cpuEinfach.HexaSetzen(false);
         this.cpuDetail.HexaSetzen(false);
         this.cpuEinfach.UnsigendSetzen(true);
         this.cpuDetail.UnsigendSetzen(true);
      } else {
         this.cpuEinfach.HexaSetzen(false);
         this.cpuDetail.HexaSetzen(false);
         this.cpuEinfach.UnsigendSetzen(false);
         this.cpuDetail.UnsigendSetzen(false);
      }
   }

   @Override
   public void CpuInvalidieren() {
      this.cpu.AnzeigeWiederholen();
   }

   @Override
   public boolean Assemblieren(String var1, Editor var2, boolean var3) {
      FehlerVerwaltung var4 = new FehlerVerwaltung();
      if (var3) {
         this.SpeicherLöschen();
      }

      this.cpu.Assemblieren(var1, var4);
      if (var4.FehlerAufgetreten()) {
         var2.FehlerAnzeigen(var4.FehlertextMelden(), var4.FehlerpositionMelden());
      } else {
         this.cpu.ZurückSetzen();
      }

      return !var4.FehlerAufgetreten();
   }

   @Override
   public boolean Übersetzen(String var1, Editor var2) {
      FehlerVerwaltung var3 = new FehlerVerwaltung();
      this.cpu.Übersetzen(var1, var3);
      if (var3.FehlerAufgetreten()) {
         var2.FehlerAnzeigen(var3.FehlertextMelden(), var3.FehlerpositionMelden());
      } else {
         this.cpu.ZurückSetzen();
      }

      return !var3.FehlerAufgetreten();
   }

   @Override
   public boolean AssemblertextZeigen(String var1, Editor var2) {
      FehlerVerwaltung var3 = new FehlerVerwaltung();
      String var5;
      if (this.erweitert) {
         if (var1.startsWith("PROGRAM")) {
            var5 = new ParserErweitert(var1, var3).Parse();
         } else {
            var5 = new MODEL.PSEUDOCODE.ParserErweitert(var1, var3).Parse();
         }
      } else if (var1.startsWith("PROGRAM")) {
         var5 = new ParserEinfach(var1, var3).Parse();
      } else {
         var5 = new MODEL.PSEUDOCODE.ParserEinfach(var1, var3).Parse();
      }

      if (var3.FehlerAufgetreten()) {
         var2.FehlerAnzeigen(var3.FehlertextMelden(), var3.FehlerpositionMelden());
      } else {
         AssemblerAnzeige var4 = new AssemblerAnzeige(this, var5);
         this.verwaltung.EditorEintragen(var4);
      }

      return !var3.FehlerAufgetreten();
   }

   @Override
   public void SpeicherLöschen() {
      SpeicherLesen.SpeicherLöschen();
   }

   @Override
   public void Ausführen() {
      this.cpu.Ausführen();
   }

   @Override
   public void EinzelSchritt() {
      this.cpu.Schritt();
   }

   @Override
   public void MikroSchritt() {
      this.cpu.MikroSchritt();
   }

   @Override
   public void ZurückSetzen() {
      this.cpu.ZurückSetzen();
   }

   @Override
   public void NeuAusführen() {
      Editor var1 = new Editor(this);
      this.verwaltung.EditorEintragen(var1);
      var1.Aktivieren();
   }

   @Override
   public void ÖffnenAusführen() {
      Editor var1 = new Editor(this);
      this.verwaltung.EditorEintragen(var1);
      var1.DateiLesen();
   }

   @Override
   public void ÖffnenAusführen(String var1) {
      Editor var2 = new Editor(this);
      this.verwaltung.EditorEintragen(var2);
      var2.DateiLesen(var1);
   }

   @Override
   public void SchließenAusführen(Anzeige var1) {
      this.verwaltung.EditorAustragen(var1);
   }

   @Override
   public void FensterTitelÄndernWeitergeben(Anzeige var1) {
      this.verwaltung.EditorTitelÄndern(var1);
   }

   @Override
   public void CpuFensterAuswählen() {
      this.verwaltung.CpuFensterAuswählen();
   }

   @Override
   public void SpeicherFensterAuswählen() {
      this.verwaltung.SpeicherFensterAuswählen();
   }

   @Override
   public void EinfacheDarstellungAnzeigen() {
      this.cpu.Übertragen(this.cpuEinfach);
      this.cpu = this.cpuEinfach;
      this.verwaltung.CpuAnzeigeWählen(false, this.erweitert);
   }

   @Override
   public void DetailDarstellungAnzeigen() {
      this.cpu.Übertragen(this.cpuDetail);
      this.cpu = this.cpuDetail;
      this.verwaltung.CpuAnzeigeWählen(true, this.erweitert);
   }

   @Override
   public void ErweiterungenEinschalten(boolean var1) {
      this.erweitert = var1;
      this.cpu.ErweitertSetzen(var1);
      this.cpu.ZurückSetzen();
      this.verwaltung.CpuAnzeigeWählen(this.cpu == this.cpuDetail, this.erweitert);
   }

   @Override
   public void ZeitschrankeSetzen(int var1) {
      this.cpu.AbbruchSchrankeSetzen(var1);
   }

   @Override
   public void BeendenAusführen() {
      this.verwaltung.BeendenMitteilen();
      System.exit(0);
   }
}
