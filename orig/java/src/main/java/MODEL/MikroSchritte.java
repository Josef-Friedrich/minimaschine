package MODEL;

enum MikroSchritte {
   komplett,
   fetch_opcode,
   fetch_adressteil,
   fetch_indirekt,
   decode,
   execute_1,
   execute_2;
}
