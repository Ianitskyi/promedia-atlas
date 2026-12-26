import type {Locale} from './i18n';

// Обкладинки друкованих медіа на картках Атласу: ідентифікатор картки → фото першої сторінки.
// Додаємо вручну, лише погоджені редактором фото; файли — у public/img/covers/.
// Ключ — id картки (не реєстраційний номер), тож щомісячне оновлення реєстру обкладинок не зачіпає.
export type Cover={src:string;width:number;height:number;caption:Record<Locale,string>};
export const COVERS:Record<string,Cover>={
  // «Славські вісті», R30-05562. Фото надіслав Андрій Яніцький 26.12.2026.
  'atlas-194e955780d67b':{src:'/img/covers/slavski-visti-2026-04.jpg',width:1200,height:1477,caption:{
    uk:'Перша сторінка газети «Славські вісті», № 21, квітень 2026 року. Фото: ПроМедіа.',
    en:'Front page of the newspaper Slavski Visti, No. 21, April 2026. Photo: ProMedia.',
    crh:'«Slavski visti» gazetasınıñ birinci saifesi, № 21, 2026 senesi aprel. Foto: ProMedia.'}},
};
