package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.HashMap;

public abstract class Parser {
   protected Scanner scanner;
   protected FehlerVerwaltung fehler;
   protected int aktToken;
   protected String programmname;
   protected CodeAblage ausgabe = new CodeAblage();
   protected HashMap<String, Bezeichner> bezeichner;

   public Parser(String var1, FehlerVerwaltung var2, boolean var3) {
      this.scanner = new Scanner(var1, var3);
      this.fehler = var2;
      this.aktToken = this.scanner.NächstesToken();
      this.programmname = "";
      this.bezeichner = new HashMap<>();
      this.bezeichner.put("GANZZAHL", new Bezeichner("GANZZAHL", Bezeichner.Bezeichnerart.typ, new TypGanzzahl()));
      this.bezeichner.put("WAHRHEITSWERT", new Bezeichner("WAHRHEITSWERT", Bezeichner.Bezeichnerart.typ, new TypWahrheitswert()));
      this.bezeichner.put("WAHR", new BezeichnerKonstante("WAHR", 1, new TypWahrheitswert()));
      this.bezeichner.put("FALSCH", new BezeichnerKonstante("FALSCH", 0, new TypWahrheitswert()));
   }

   public abstract String Parse();

   protected boolean BlockendeTesten() {
      return this.aktToken == 23
         || this.aktToken == 22
         || this.aktToken == 24
         || this.aktToken == 32
         || this.aktToken == 38
         || this.aktToken == 33
         || this.aktToken == 46
         || this.aktToken == 47
         || this.aktToken == 43
         || this.aktToken == 103
         || this.aktToken == 11;
   }

   protected void SkipBisZeile() {
      while (this.aktToken != 4 && this.aktToken != 0) {
         this.aktToken = this.scanner.NächstesToken();
      }
   }
}
