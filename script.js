// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ (Главная / Загрузка / Документ)
function showView(viewId) {
	document.querySelectorAll('.view').forEach(v => v.classList.remove('active'))
	const target = document.getElementById(viewId)
	if (target) target.classList.add('active')
}

// ЛОГИКА ЗАГРУЗКИ (Имитация работы системы)
// Теперь принимает параметр, какой именно документ открыть после загрузки
function startLoading(targetViewId = 'view-document') {
	showView('view-loading')
	setTimeout(() => {
		showView(targetViewId)
	}, 4000) // 4 секунды
}

// ПЕРЕКЛЮЧЕНИЕ ТАБОВ (Документ / Реквизиты)
function switchTab(tabId) {
	// Ищем активный сейчас экран (удостоверение или права)
	const activeView = document.querySelector('.view.active')
	if (!activeView) return

	// 1. Убираем класс active у кнопок табов ТОЛЬКО в текущем экране
	activeView
		.querySelectorAll('.tab-btn')
		.forEach(btn => btn.classList.remove('active'))

	// 2. Скрываем карточки контента ТОЛЬКО в текущем экране
	activeView
		.querySelectorAll('.card-content')
		.forEach(card => (card.style.display = 'none'))

	// 3. Добавляем active нажатой кнопке
	if (event && event.currentTarget) {
		event.currentTarget.classList.add('active')
	}

	// 4. Показываем нужную карточку
	const targetCard = document.getElementById(tabId)
	if (targetCard) {
		targetCard.style.display = 'flex'
	}
}

// ЛОГИКА ЗУМА И ПЕРЕМЕЩЕНИЯ ФОТО
// Функция инициализации зума (поддерживает работу на разных экранах)
function initZoom() {
	const photos = document.querySelectorAll('.main-photo')

	photos.forEach(photo => {
		const container = photo.parentElement
		let scale = 1,
			lastScale = 1,
			startDist = 0
		let posX = 0,
			posY = 0,
			startX = 0,
			startY = 0,
			lastPosX = 0,
			lastPosY = 0

		container.addEventListener('touchstart', e => {
			if (e.touches.length === 2) {
				startDist = Math.hypot(
					e.touches[0].pageX - e.touches[1].pageX,
					e.touches[0].pageY - e.touches[1].pageY
				)
			} else if (e.touches.length === 1) {
				startX = e.touches[0].pageX - lastPosX
				startY = e.touches[0].pageY - lastPosY
			}
		})

		container.addEventListener('touchmove', e => {
			if (e.touches.length === 2) {
				e.preventDefault()
				const currDist = Math.hypot(
					e.touches[0].pageX - e.touches[1].pageX,
					e.touches[0].pageY - e.touches[1].pageY
				)
				scale = Math.min(Math.max(1, lastScale * (currDist / startDist)), 4)
				applyTransform(photo, posX, posY, scale, false)
			} else if (e.touches.length === 1 && scale > 1) {
				e.preventDefault()
				posX = e.touches[0].pageX - startX
				posY = e.touches[0].pageY - startY
				applyTransform(photo, posX, posY, scale, false)
			}
		})

		container.addEventListener('touchend', () => {
			lastScale = scale
			lastPosX = posX
			lastPosY = posY
			if (scale <= 1.1) {
				scale = 1
				lastScale = 1
				posX = 0
				posY = 0
				lastPosX = 0
				lastPosY = 0
				applyTransform(photo, 0, 0, 1, true)
			}
		})
	})
}

function applyTransform(el, x, y, s, withTransition) {
	el.style.transition = withTransition ? 'transform 0.3s ease-out' : 'none'
	el.style.transform = `translate(${x}px, ${y}px) scale(${s})`
}

// Запускаем зум при загрузке страницы
document.addEventListener('DOMContentLoaded', initZoom)

// QR МОДАЛКА
function openQr() {
	const modal = document.getElementById('qrModal')
	if (modal) modal.style.display = 'block'
}

function closeModal() {
	const modal = document.getElementById('qrModal')
	if (modal) modal.style.display = 'none'
}

// Привязка клика к кнопке "Предъявить документ"
document.addEventListener('click', function (e) {
	if (e.target.closest('.primary-btn')) {
		openQr()
	}
})

// ОТПРАВКА PDF
document.addEventListener('click', async function (e) {
	if (e.target.closest('.share-btn')) {
		const pdfUrl = '060131500086-20250603111642292.pdf'
		try {
			const response = await fetch(pdfUrl)
			const blob = await response.blob()
			const file = new File([blob], 'Документ.pdf', {
				type: 'application/pdf',
			})
			if (navigator.canShare && navigator.canShare({ files: [file] })) {
				await navigator.share({ files: [file] })
			} else {
				window.open(pdfUrl, '_blank')
			}
		} catch (err) {
			window.open(pdfUrl, '_blank')
		}
	}
})

function copyValue(button) {
	const valueEl = button.closest('.req-item').querySelector('.val')
	const text = valueEl.innerText

	navigator.clipboard.writeText(text).then(() => {
		button.style.color = '#34C759' // зелёный как в iOS
		setTimeout(() => {
			button.style.color = '#8e8e93'
		}, 800)
	})
}
