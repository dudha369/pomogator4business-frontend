// Тексты экранов ошибок. Ключи `errors.<вид>.<поле>`: вид — `ErrorKind`
// (shared/lib/errorCatalog), поля title / reason / todo1 / todo2.
export const RU = {
  'errors.todo': 'Что можно сделать',
  'errors.checking': 'Проверяем соединение…',
  'errors.details': 'Подробнее',
  'errors.details.code': 'Код',
  'errors.details.status': 'Статус',
  'errors.details.request': 'Идентификатор запроса',
  'errors.details.time': 'Время',
  'errors.copy': 'Скопировать код',
  'errors.copied': 'Скопировано',
  'errors.unexpected.code': 'Код ошибки',
  'errors.maintenance.until': 'Ориентировочно до {time}',
  'errors.frozen.until':
    'Ограничение действует до {time}; архив продолжает записываться',
  'errors.banned.until': 'Ограничение действует до {time}',
  'errors.banned.forever': 'Ограничение бессрочное',
  'errors.rate_limited.again': 'Повторите',

  'errors.offline.title': 'Нет интернета',
  'errors.offline.reason': 'Нет связи или доступ к сервису ограничен',
  'errors.offline.todo1': 'Проверьте подключение к интернету',
  'errors.offline.todo2': 'Если включён VPN, выключите его или смените',

  'errors.server_down.title': 'Сервер не отвечает',
  'errors.server_down.reason':
    'Проблема на стороне сервиса, ваш интернет работает',
  'errors.server_down.todo1': 'Подождите пару минут и нажмите «Повторить»',
  'errors.server_down.todo2': 'Если не помогает, зайдите позже',

  'errors.server_starting.title': 'Сервер запускается',
  'errors.server_starting.reason':
    'После простоя ему нужно до минуты, чтобы проснуться',
  'errors.server_starting.todo1': 'Подождите: мы повторим запрос сами',
  'errors.server_starting.todo2': 'Можно нажать «Повторить» вручную',

  'errors.maintenance.title': 'Технический перерыв',
  'errors.maintenance.reason': 'Сервис скоро вернётся',
  'errors.maintenance.todo1': 'Зайдите чуть позже',
  'errors.maintenance.todo2': 'Закройте и снова откройте приложение',

  'errors.rate_limited.title': 'Слишком много запросов',
  'errors.rate_limited.reason': 'Вы слишком часто обращаетесь к сервису',
  'errors.rate_limited.todo1': 'Подождите немного',
  'errors.rate_limited.todo2': 'Затем повторите действие',

  'errors.session_expired.title': 'Сеанс устарел',
  'errors.session_expired.reason': 'Приложению нужно заново подтвердить вход',
  'errors.session_expired.todo1': 'Закройте мини-приложение',
  'errors.session_expired.todo2': 'Откройте его заново из бота',

  'errors.not_allowed.title': 'Нет доступа',
  'errors.not_allowed.reason': 'Этому аккаунту доступ к сервису не выдан',
  'errors.not_allowed.todo1':
    'Проверьте, что открыли приложение с нужного аккаунта',
  'errors.not_allowed.todo2': 'Откройте бота и запустите приложение оттуда',

  'errors.banned.title': 'Доступ ограничен',
  'errors.banned.reason': 'Доступ к сервису для вашего аккаунта ограничен',
  'errors.banned.todo1': 'Дождитесь окончания срока, если он указан',
  'errors.banned.todo2': 'Если это ошибка, обратитесь к администратору сервиса',

  'errors.frozen.title': 'Временное ограничение',
  'errors.frozen.reason':
    'Работа сервиса для вашего аккаунта временно ограничена из-за необычной активности',
  'errors.frozen.todo1':
    'Подождите окончания срока: архив всё это время продолжает записываться',
  'errors.frozen.todo2': 'Если это ошибка, обратитесь к администратору сервиса',
  'errors.feature_disabled.title': 'Функция отключена',
  'errors.feature_disabled.reason':
    'Администратор временно выключил эту функцию',
  'errors.feature_disabled.todo1': 'Загляните позже',
  'errors.feature_disabled.todo2': 'Остальные разделы работают как обычно',

  'errors.limit_reached.title': 'Лимит исчерпан',
  'errors.limit_reached.reason': 'Достигнут лимит вашего тарифа',
  'errors.limit_reached.todo1': 'Освободите место: удалите ненужное',
  'errors.limit_reached.todo2': 'Или дождитесь обновления лимита',

  'errors.not_found.title': 'Не найдено',
  'errors.not_found.reason': 'Такой страницы или записи нет',
  'errors.not_found.todo1': 'Вернитесь на главную',
  'errors.not_found.todo2': 'Запись могли удалить',

  'errors.outdated.title': 'Приложение устарело',
  'errors.outdated.reason': 'Вышла новая версия, а открыта старая',
  'errors.outdated.todo1': 'Нажмите «Обновить»',
  'errors.outdated.todo2': 'Если не помогло, закройте и откройте приложение',

  'errors.unexpected.title': 'Что-то пошло не так',
  'errors.unexpected.reason': 'Произошла непредвиденная ошибка',
  'errors.unexpected.todo1': 'Нажмите «Повторить»',
  'errors.unexpected.todo2':
    'Если повторяется, сообщите код ошибки администратору',

  'errors.no_telegram.title': 'Откройте через Telegram',
  'errors.no_telegram.reason': 'Приложение работает только внутри Telegram',
  'errors.no_telegram.todo1': 'Откройте бота в Telegram',
  'errors.no_telegram.todo2': 'Запустите приложение из бота',
  'errors.consent.title': 'Примите условия',
  'errors.consent.reason':
    'Без согласия с условиями использования и политикой конфиденциальности сервис не работает',
  'errors.consent.todo1': 'Откройте документы по ссылкам ниже',
  'errors.consent.todo2': 'Нажмите «Принимаю», чтобы продолжить',
  'errors.consent.accept': 'Принимаю',
  'errors.consent.terms': 'Условия использования',
  'errors.consent.privacy': 'Политика конфиденциальности',
  'errors.consent.failed':
    'Не получилось сохранить согласие, попробуйте ещё раз',
};

export const EN: Record<keyof typeof RU, string> = {
  'errors.todo': 'What you can do',
  'errors.checking': 'Checking the connection…',
  'errors.details': 'Details',
  'errors.details.code': 'Code',
  'errors.details.status': 'Status',
  'errors.details.request': 'Request ID',
  'errors.details.time': 'Time',
  'errors.copy': 'Copy code',
  'errors.copied': 'Copied',
  'errors.unexpected.code': 'Error code',
  'errors.maintenance.until': 'Expected until {time}',
  'errors.frozen.until':
    'The restriction lasts until {time}; your archive keeps recording',
  'errors.banned.until': 'The restriction lasts until {time}',
  'errors.banned.forever': 'The restriction is permanent',
  'errors.rate_limited.again': 'Try again',

  'errors.offline.title': 'No internet',
  'errors.offline.reason':
    'No connection, or access to the service is restricted',
  'errors.offline.todo1': 'Check your internet connection',
  'errors.offline.todo2': 'If a VPN is on, turn it off or switch it',

  'errors.server_down.title': 'Server not responding',
  'errors.server_down.reason':
    'The problem is on the service side; your internet works',
  'errors.server_down.todo1': 'Wait a couple of minutes and tap Retry',
  'errors.server_down.todo2': 'If it does not help, come back later',

  'errors.server_starting.title': 'Server is starting',
  'errors.server_starting.reason':
    'After a period of inactivity it needs up to a minute to wake up',
  'errors.server_starting.todo1': 'Wait: we will retry automatically',
  'errors.server_starting.todo2': 'You can also tap Retry yourself',

  'errors.maintenance.title': 'Maintenance',
  'errors.maintenance.reason': 'The service will be back soon',
  'errors.maintenance.todo1': 'Come back a bit later',
  'errors.maintenance.todo2': 'Close and reopen the app',

  'errors.rate_limited.title': 'Too many requests',
  'errors.rate_limited.reason': 'You are using the service too often',
  'errors.rate_limited.todo1': 'Wait a little',
  'errors.rate_limited.todo2': 'Then repeat the action',

  'errors.session_expired.title': 'Session expired',
  'errors.session_expired.reason':
    'The app needs to confirm your sign-in again',
  'errors.session_expired.todo1': 'Close the mini app',
  'errors.session_expired.todo2': 'Reopen it from the bot',

  'errors.not_allowed.title': 'No access',
  'errors.not_allowed.reason':
    'This account has not been given access to the service',
  'errors.not_allowed.todo1':
    'Make sure you opened the app from the right account',
  'errors.not_allowed.todo2': 'Open the bot and launch the app from there',

  'errors.banned.title': 'Access restricted',
  'errors.banned.reason':
    'Access to the service is restricted for your account',
  'errors.banned.todo1': 'Wait until the restriction ends, if a date is shown',
  'errors.banned.todo2':
    'If this is a mistake, contact the service administrator',

  'errors.frozen.title': 'Temporarily restricted',
  'errors.frozen.reason':
    'The service is temporarily restricted for your account because of unusual activity',
  'errors.frozen.todo1':
    'Wait until it ends: your archive keeps recording meanwhile',
  'errors.frozen.todo2':
    'If this is a mistake, contact the service administrator',
  'errors.feature_disabled.title': 'Feature turned off',
  'errors.feature_disabled.reason':
    'The administrator has temporarily turned this feature off',
  'errors.feature_disabled.todo1': 'Check back later',
  'errors.feature_disabled.todo2': 'Other sections work as usual',

  'errors.limit_reached.title': 'Limit reached',
  'errors.limit_reached.reason': 'You have reached the limit of your plan',
  'errors.limit_reached.todo1': 'Free up space: delete what you no longer need',
  'errors.limit_reached.todo2': 'Or wait for the limit to reset',

  'errors.not_found.title': 'Not found',
  'errors.not_found.reason': 'There is no such page or record',
  'errors.not_found.todo1': 'Go back to the home screen',
  'errors.not_found.todo2': 'The record may have been deleted',

  'errors.outdated.title': 'App is out of date',
  'errors.outdated.reason': 'A new version is out, but an old one is open',
  'errors.outdated.todo1': 'Tap Reload',
  'errors.outdated.todo2': 'If it does not help, close and reopen the app',

  'errors.unexpected.title': 'Something went wrong',
  'errors.unexpected.reason': 'An unexpected error occurred',
  'errors.unexpected.todo1': 'Tap Retry',
  'errors.unexpected.todo2':
    'If it keeps happening, send the error code to the administrator',

  'errors.no_telegram.title': 'Open in Telegram',
  'errors.no_telegram.reason': 'The app only works inside Telegram',
  'errors.no_telegram.todo1': 'Open the bot in Telegram',
  'errors.no_telegram.todo2': 'Launch the app from the bot',
  'errors.consent.title': 'Accept the terms',
  'errors.consent.reason':
    'The service does not work without consent to the Terms of Use and the Privacy Policy',
  'errors.consent.todo1': 'Open the documents with the links below',
  'errors.consent.todo2': 'Tap “Accept” to continue',
  'errors.consent.accept': 'Accept',
  'errors.consent.terms': 'Terms of Use',
  'errors.consent.privacy': 'Privacy Policy',
  'errors.consent.failed': 'Could not save your consent, please try again',
};

export const UK: Record<keyof typeof RU, string> = {
  'errors.todo': 'Що можна зробити',
  'errors.checking': 'Перевіряємо з’єднання…',
  'errors.details': 'Докладніше',
  'errors.details.code': 'Код',
  'errors.details.status': 'Статус',
  'errors.details.request': 'Ідентифікатор запиту',
  'errors.details.time': 'Час',
  'errors.copy': 'Скопіювати код',
  'errors.copied': 'Скопійовано',
  'errors.unexpected.code': 'Код помилки',
  'errors.maintenance.until': 'Орієнтовно до {time}',
  'errors.frozen.until': 'Обмеження діє до {time}; архів і далі записується',
  'errors.banned.until': 'Обмеження діє до {time}',
  'errors.banned.forever': 'Обмеження безстрокове',
  'errors.rate_limited.again': 'Повторіть',

  'errors.offline.title': 'Немає інтернету',
  'errors.offline.reason': 'Немає зв’язку або доступ до сервісу обмежено',
  'errors.offline.todo1': 'Перевірте підключення до інтернету',
  'errors.offline.todo2': 'Якщо ввімкнено VPN, вимкніть його або змініть',

  'errors.server_down.title': 'Сервер не відповідає',
  'errors.server_down.reason': 'Проблема на боці сервісу, ваш інтернет працює',
  'errors.server_down.todo1': 'Зачекайте кілька хвилин і натисніть «Повторити»',
  'errors.server_down.todo2': 'Якщо не допомагає, зайдіть пізніше',

  'errors.server_starting.title': 'Сервер запускається',
  'errors.server_starting.reason':
    'Після простою йому потрібно до хвилини, щоб прокинутися',
  'errors.server_starting.todo1': 'Зачекайте: ми повторимо запит самі',
  'errors.server_starting.todo2': 'Можна натиснути «Повторити» вручну',

  'errors.maintenance.title': 'Технічна перерва',
  'errors.maintenance.reason': 'Сервіс скоро повернеться',
  'errors.maintenance.todo1': 'Зайдіть трохи пізніше',
  'errors.maintenance.todo2': 'Закрийте й знову відкрийте застосунок',

  'errors.rate_limited.title': 'Забагато запитів',
  'errors.rate_limited.reason': 'Ви надто часто звертаєтесь до сервісу',
  'errors.rate_limited.todo1': 'Зачекайте трохи',
  'errors.rate_limited.todo2': 'Потім повторіть дію',

  'errors.session_expired.title': 'Сеанс застарів',
  'errors.session_expired.reason': 'Застосунку потрібно знову підтвердити вхід',
  'errors.session_expired.todo1': 'Закрийте мінізастосунок',
  'errors.session_expired.todo2': 'Відкрийте його знову з бота',

  'errors.not_allowed.title': 'Немає доступу',
  'errors.not_allowed.reason': 'Цьому акаунту доступ до сервісу не надано',
  'errors.not_allowed.todo1':
    'Перевірте, що відкрили застосунок з потрібного акаунта',
  'errors.not_allowed.todo2': 'Відкрийте бота й запустіть застосунок звідти',

  'errors.banned.title': 'Доступ обмежено',
  'errors.banned.reason': 'Доступ до сервісу для вашого акаунта обмежено',
  'errors.banned.todo1': 'Дочекайтеся завершення терміну, якщо його вказано',
  'errors.banned.todo2':
    'Якщо це помилка, зверніться до адміністратора сервісу',

  'errors.frozen.title': 'Тимчасове обмеження',
  'errors.frozen.reason':
    'Роботу сервісу для вашого акаунта тимчасово обмежено через незвичну активність',
  'errors.frozen.todo1':
    'Зачекайте завершення терміну: архів увесь цей час записується',
  'errors.frozen.todo2':
    'Якщо це помилка, зверніться до адміністратора сервісу',
  'errors.feature_disabled.title': 'Функцію вимкнено',
  'errors.feature_disabled.reason':
    'Адміністратор тимчасово вимкнув цю функцію',
  'errors.feature_disabled.todo1': 'Загляньте пізніше',
  'errors.feature_disabled.todo2': 'Інші розділи працюють як зазвичай',

  'errors.limit_reached.title': 'Ліміт вичерпано',
  'errors.limit_reached.reason': 'Досягнуто ліміт вашого тарифу',
  'errors.limit_reached.todo1': 'Звільніть місце: видаліть непотрібне',
  'errors.limit_reached.todo2': 'Або дочекайтеся оновлення ліміту',

  'errors.not_found.title': 'Не знайдено',
  'errors.not_found.reason': 'Такої сторінки або запису немає',
  'errors.not_found.todo1': 'Поверніться на головну',
  'errors.not_found.todo2': 'Запис могли видалити',

  'errors.outdated.title': 'Застосунок застарів',
  'errors.outdated.reason': 'Вийшла нова версія, а відкрита стара',
  'errors.outdated.todo1': 'Натисніть «Оновити»',
  'errors.outdated.todo2': 'Якщо не допомогло, закрийте й відкрийте застосунок',

  'errors.unexpected.title': 'Щось пішло не так',
  'errors.unexpected.reason': 'Сталася непередбачена помилка',
  'errors.unexpected.todo1': 'Натисніть «Повторити»',
  'errors.unexpected.todo2':
    'Якщо повторюється, повідомте код помилки адміністратору',

  'errors.no_telegram.title': 'Відкрийте через Telegram',
  'errors.no_telegram.reason': 'Застосунок працює лише всередині Telegram',
  'errors.no_telegram.todo1': 'Відкрийте бота в Telegram',
  'errors.no_telegram.todo2': 'Запустіть застосунок із бота',
  'errors.consent.title': 'Прийміть умови',
  'errors.consent.reason':
    'Без згоди з умовами використання та політикою конфіденційності сервіс не працює',
  'errors.consent.todo1': 'Відкрийте документи за посиланнями нижче',
  'errors.consent.todo2': 'Натисніть «Приймаю», щоб продовжити',
  'errors.consent.accept': 'Приймаю',
  'errors.consent.terms': 'Умови використання',
  'errors.consent.privacy': 'Політика конфіденційності',
  'errors.consent.failed': 'Не вдалося зберегти згоду, спробуйте ще раз',
};
