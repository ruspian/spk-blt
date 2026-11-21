export interface KelompokDusun {
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly baris: ReadonlyArray<BarisPeringkat>;
}

export interface ItemMenu {
  readonly href: string;
  readonly label: string;
  readonly ikon: NamaIkon;
}
