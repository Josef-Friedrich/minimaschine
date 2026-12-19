package MODEL;

interface SpeicherMeldungsErzeuger {
   void Registrieren(SpeicherBeobachter var1);

   void Abmelden(SpeicherBeobachter var1);
}
