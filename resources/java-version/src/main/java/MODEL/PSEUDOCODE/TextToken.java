package MODEL.PSEUDOCODE;

import java.util.HashMap;

class TextToken {
   private HashMap<String, Integer> tokentabelle = new HashMap<>(20);
   private static TextToken dasObjekt = new TextToken();

   private TextToken() {
      this.tokentabelle.put("programm", 10);
      this.tokentabelle.put("endeprogramm", 11);
      this.tokentabelle.put("attribut", 12);
      this.tokentabelle.put("var", 12);
      this.tokentabelle.put("falls", 20);
      this.tokentabelle.put("dann", 21);
      this.tokentabelle.put("sonstfalls", 22);
      this.tokentabelle.put("sonst", 23);
      this.tokentabelle.put("endefalls", 24);
      this.tokentabelle.put("wiederhole", 30);
      this.tokentabelle.put("solange", 31);
      this.tokentabelle.put("endewiederhole", 32);
      this.tokentabelle.put("bis", 33);
      this.tokentabelle.put("zähle", 35);
      this.tokentabelle.put("von", 36);
      this.tokentabelle.put("schritt", 37);
      this.tokentabelle.put("endezähle", 38);
      this.tokentabelle.put("für", 40);
      this.tokentabelle.put("alle", 41);
      this.tokentabelle.put("jedes", 41);
      this.tokentabelle.put("in", 42);
      this.tokentabelle.put("endefür", 43);
      this.tokentabelle.put("unterscheide", 45);
      this.tokentabelle.put("fall", 46);
      this.tokentabelle.put("endeunterscheide", 47);
      this.tokentabelle.put("und", 66);
      this.tokentabelle.put("oder", 67);
      this.tokentabelle.put("nicht", 68);
      this.tokentabelle.put("FELD", 13);
      this.tokentabelle.put("methode", 102);
      this.tokentabelle.put("endemethode", 103);
      this.tokentabelle.put("return", 104);
   }

   static TextToken TokenlisteGeben() {
      return dasObjekt;
   }

   boolean BezeichnerTesten(String var1, boolean var2) {
      return this.tokentabelle.containsKey(var1) && (var2 || this.tokentabelle.get(var1) < 102);
   }

   int TokenwertGeben(String var1) {
      return this.tokentabelle.get(var1);
   }
}
