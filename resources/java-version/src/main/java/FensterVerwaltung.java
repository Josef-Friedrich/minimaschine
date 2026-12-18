import java.util.ArrayList;

class FensterVerwaltung {
   private ArrayList<Anzeige> offen = new ArrayList<>();
   private Anzeige cpuanzeige;
   private Anzeige cpuanzeigeEinfach;
   private Anzeige cpuanzeigeDetail;
   private Anzeige cpuanzeigeEinfachErweitert;
   private Anzeige speicheranzeige;

   FensterVerwaltung(Anzeige var1, Anzeige var2, Anzeige var3, Anzeige var4) {
      this.cpuanzeige = var1;
      this.cpuanzeigeEinfach = var1;
      this.cpuanzeigeDetail = var2;
      this.cpuanzeigeEinfachErweitert = var3;
      var2.Ausblenden();
      var3.Ausblenden();
      this.speicheranzeige = var4;
   }

   void EditorEintragen(Anzeige var1) {
      for (int var2 = 0; var2 < this.offen.size(); var2++) {
         var1.FenstereintragHinzufügen(var2, this.offen.get(var2));
      }

      this.offen.add(var1);
      int var5 = this.offen.indexOf(var1);

      for (Anzeige var4 : this.offen) {
         var4.FenstereintragHinzufügen(var5, var1);
      }

      this.cpuanzeige.FenstereintragHinzufügen(var5, var1);
      this.speicheranzeige.FenstereintragHinzufügen(var5, var1);
   }

   void EditorAustragen(Anzeige var1) {
      int var2 = this.offen.indexOf(var1);
      this.offen.remove(var1);

      for (Anzeige var4 : this.offen) {
         var4.FenstereintragEntfernen(var2);
      }

      this.cpuanzeige.FenstereintragEntfernen(var2);
      this.speicheranzeige.FenstereintragEntfernen(var2);
   }

   void EditorTitelÄndern(Anzeige var1) {
      int var2 = this.offen.indexOf(var1);

      for (Anzeige var4 : this.offen) {
         var4.FenstereintragÄndern(var2, var1);
      }

      this.cpuanzeige.FenstereintragÄndern(var2, var1);
      this.speicheranzeige.FenstereintragÄndern(var2, var1);
   }

   void CpuFensterAuswählen() {
      this.cpuanzeige.Aktivieren();
   }

   void SpeicherFensterAuswählen() {
      this.speicheranzeige.Aktivieren();
   }

   void CpuAnzeigeWählen(boolean var1, boolean var2) {
      if (var1) {
         this.cpuanzeige = this.cpuanzeigeDetail;
         this.cpuanzeigeDetail.Aktivieren();
         this.cpuanzeigeEinfach.Ausblenden();
         this.cpuanzeigeEinfachErweitert.Ausblenden();
      } else {
         if (var2) {
            this.cpuanzeige = this.cpuanzeigeEinfachErweitert;
            this.cpuanzeigeEinfachErweitert.Aktivieren();
            this.cpuanzeigeEinfach.Ausblenden();
         } else {
            this.cpuanzeige = this.cpuanzeigeEinfach;
            this.cpuanzeigeEinfach.Aktivieren();
            this.cpuanzeigeEinfachErweitert.Ausblenden();
         }

         this.cpuanzeigeDetail.Ausblenden();
         ((CpuAnzeige)this.cpuanzeige).erweiterungenItem.setSelected(var2);
      }
   }

   void BeendenMitteilen() {
      for (Anzeige var2 : this.offen) {
         var2.BeendenMitteilen();
      }
   }
}
