// UI Interactions - Vanilla JavaScript ES6 Modules
// Accessibility-first approach with WCAG 2.2 compliance

class AccessibilityManager {
  constructor() {
    this.init()
  }

  init() {
    this.setupMobileMenu()
    this.setupFAQ()
    this.setupFormValidation()
    this.setupSmoothScrolling()
    this.setupKeyboardNavigation()
    this.announcePageLoad()
  }

  // Mobile menu functionality - WCAG 2.1.1 A, 4.1.2 A
  setupMobileMenu() {
    const menuToggle = document.querySelector(".mobile-menu-toggle")
    const navigation = document.querySelector(".navigation")

    if (!menuToggle || !navigation) return

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true"

      // Toggle ARIA state
      menuToggle.setAttribute("aria-expanded", !isExpanded)

      // Toggle navigation visibility
      navigation.classList.toggle("navigation--open")

      // Update button label
      menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menú de navegación" : "Cerrar menú de navegación")

      // Manage focus
      if (!isExpanded) {
        // Focus first navigation link when opening
        const firstLink = navigation.querySelector(".navigation__link")
        if (firstLink) {
          setTimeout(() => firstLink.focus(), 100)
        }
      }
    })

    // Close menu when clicking navigation links
    const navLinks = navigation.querySelectorAll(".navigation__link")
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false")
        navigation.classList.remove("navigation--open")
        menuToggle.setAttribute("aria-label", "Abrir menú de navegación")
      })
    })

    // Close menu on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navigation.classList.contains("navigation--open")) {
        menuToggle.setAttribute("aria-expanded", "false")
        navigation.classList.remove("navigation--open")
        menuToggle.setAttribute("aria-label", "Abrir menú de navegación")
        menuToggle.focus()
      }
    })
  }

  // FAQ accordion functionality - WCAG 2.1.1 A, 4.1.2 A, 4.1.3 AA
  setupFAQ() {
    const faqButtons = document.querySelectorAll(".faq__question")

    faqButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const isExpanded = button.getAttribute("aria-expanded") === "true"
        const targetId = button.getAttribute("aria-controls")
        const targetAnswer = document.getElementById(targetId)

        if (!targetAnswer) return

        // Close all other FAQ items
        faqButtons.forEach((otherButton) => {
          if (otherButton !== button) {
            otherButton.setAttribute("aria-expanded", "false")
            const otherId = otherButton.getAttribute("aria-controls")
            const otherAnswer = document.getElementById(otherId)
            if (otherAnswer) {
              otherAnswer.style.display = "none"
              otherAnswer.setAttribute("aria-expanded", "false")
            }
          }
        })

        // Toggle current FAQ item
        button.setAttribute("aria-expanded", !isExpanded)

        if (!isExpanded) {
          targetAnswer.style.display = "block"
          targetAnswer.setAttribute("aria-expanded", "true")

          // Announce to screen readers
          this.announceToScreenReader(`Sección expandida: ${button.textContent.trim()}`)
        } else {
          targetAnswer.style.display = "none"
          targetAnswer.setAttribute("aria-expanded", "false")

          // Announce to screen readers
          this.announceToScreenReader(`Sección contraída: ${button.textContent.trim()}`)
        }
      })

      // Keyboard support
      button.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          button.click()
        }
      })
    })
  }

  // Form validation with live feedback - WCAG 3.3.1 A, 3.3.2 A, 4.1.3 AA
  setupFormValidation() {
    const form = document.querySelector(".contact__form")
    if (!form) return

    const formMessages = document.getElementById("form-messages")
    const inputs = form.querySelectorAll(".form-input, .form-textarea")

    // Real-time validation
    inputs.forEach((input) => {
      const errorElement = document.getElementById(`${input.name}-error`)

      // Validate on blur
      input.addEventListener("blur", () => {
        this.validateField(input, errorElement)
      })

      // Clear errors on input
      input.addEventListener("input", () => {
        if (errorElement && errorElement.classList.contains("form-error--visible")) {
          this.clearFieldError(input, errorElement)
        }
      })
    })

    // Form submission
    form.addEventListener("submit", (e) => {
      e.preventDefault()

      let isValid = true
      const errors = []

      // Validate all fields
      inputs.forEach((input) => {
        const errorElement = document.getElementById(`${input.name}-error`)
        if (!this.validateField(input, errorElement)) {
          isValid = false
          errors.push(input.name)
        }
      })

      if (isValid) {
        this.handleFormSuccess(formMessages)
      } else {
        this.handleFormErrors(formMessages, errors)
        // Focus first error field
        const firstErrorField = form.querySelector(`[name="${errors[0]}"]`)
        if (firstErrorField) {
          firstErrorField.focus()
        }
      }
    })
  }

  validateField(input, errorElement) {
    const value = input.value.trim()
    let isValid = true
    let errorMessage = ""

    // Required field validation
    if (input.hasAttribute("required") && !value) {
      isValid = false
      errorMessage = `El campo ${this.getFieldLabel(input)} es obligatorio.`
    }
    // Email validation
    else if (input.type === "email" && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        isValid = false
        errorMessage = "Por favor, introduce un email válido."
      }
    }
    // Minimum length validation
    else if (input.name === "mensaje" && value && value.length < 10) {
      isValid = false
      errorMessage = "El mensaje debe tener al menos 10 caracteres."
    }

    if (!isValid && errorElement) {
      this.showFieldError(input, errorElement, errorMessage)
    } else if (errorElement) {
      this.clearFieldError(input, errorElement)
    }

    return isValid
  }

  showFieldError(input, errorElement, message) {
    input.setAttribute("aria-invalid", "true")
    errorElement.textContent = message
    errorElement.classList.add("form-error--visible")

    // Announce error to screen readers
    this.announceToScreenReader(`Error: ${message}`)
  }

  clearFieldError(input, errorElement) {
    input.setAttribute("aria-invalid", "false")
    errorElement.textContent = ""
    errorElement.classList.remove("form-error--visible")
  }

  getFieldLabel(input) {
    const label = document.querySelector(`label[for="${input.id}"]`)
    return label ? label.textContent.replace("*", "").trim() : input.name
  }

  handleFormSuccess(formMessages) {
    formMessages.className = "form-messages form-messages--success"
    formMessages.textContent = "¡Mensaje enviado correctamente! Te contactaremos pronto."

    // Announce success
    this.announceToScreenReader("Formulario enviado correctamente")

    // Scroll to message
    formMessages.scrollIntoView({ behavior: "smooth", block: "center" })

    // Reset form after delay
    setTimeout(() => {
      document.querySelector(".contact__form").reset()
      formMessages.style.display = "none"
    }, 5000)
  }

  handleFormErrors(formMessages, errors) {
    formMessages.className = "form-messages form-messages--error"
    formMessages.textContent = `Por favor, corrige los errores en los siguientes campos: ${errors.join(", ")}.`

    // Announce errors
    this.announceToScreenReader(`Errores en el formulario: ${errors.length} campos requieren atención`)
  }

  // Smooth scrolling for anchor links - WCAG 2.4.3 A
  setupSmoothScrolling() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]')

    anchorLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href").substring(1)
        const targetElement = document.getElementById(targetId)

        if (targetElement) {
          e.preventDefault()

          // Smooth scroll to target
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })

          // Set focus to target for screen readers
          setTimeout(() => {
            targetElement.setAttribute("tabindex", "-1")
            targetElement.focus()

            // Remove tabindex after focus
            targetElement.addEventListener(
              "blur",
              () => {
                targetElement.removeAttribute("tabindex")
              },
              { once: true },
            )
          }, 500)
        }
      })
    })
  }

  // Enhanced keyboard navigation - WCAG 2.1.1 A, 2.1.2 A
  setupKeyboardNavigation() {
    // Skip link functionality
    const skipLink = document.querySelector(".skip-link")
    if (skipLink) {
      skipLink.addEventListener("click", (e) => {
        e.preventDefault()
        const target = document.querySelector(skipLink.getAttribute("href"))
        if (target) {
          target.setAttribute("tabindex", "-1")
          target.focus()
        }
      })
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Alt + M: Focus main navigation
      if (e.altKey && e.key === "m") {
        e.preventDefault()
        const nav = document.querySelector(".navigation__link")
        if (nav) nav.focus()
        this.announceToScreenReader("Navegación principal")
      }

      // Alt + C: Focus main content
      if (e.altKey && e.key === "c") {
        e.preventDefault()
        const main = document.getElementById("main-content")
        if (main) {
          main.setAttribute("tabindex", "-1")
          main.focus()
        }
        this.announceToScreenReader("Contenido principal")
      }

      // Alt + F: Focus contact form
      if (e.altKey && e.key === "f") {
        e.preventDefault()
        const form = document.querySelector(".contact__form input")
        if (form) form.focus()
        this.announceToScreenReader("Formulario de contacto")
      }
    })

    // Trap focus in mobile menu when open
    this.setupFocusTrap()
  }

  setupFocusTrap() {
    const navigation = document.querySelector(".navigation")
    const menuToggle = document.querySelector(".mobile-menu-toggle")

    if (!navigation || !menuToggle) return

    document.addEventListener("keydown", (e) => {
      if (!navigation.classList.contains("navigation--open")) return

      if (e.key === "Tab") {
        const focusableElements = navigation.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')

        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]

        if (e.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            e.preventDefault()
            lastElement.focus()
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            e.preventDefault()
            firstElement.focus()
          }
        }
      }
    })
  }

  // Screen reader announcements - WCAG 4.1.3 AA
  announceToScreenReader(message) {
    const announcement = document.createElement("div")
    announcement.setAttribute("aria-live", "polite")
    announcement.setAttribute("aria-atomic", "true")
    announcement.className = "sr-only"
    announcement.textContent = message

    document.body.appendChild(announcement)

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }

  announcePageLoad() {
    // Announce page load completion
    window.addEventListener("load", () => {
      setTimeout(() => {
        this.announceToScreenReader(
          "Página cargada completamente. Curso de Accesibilidad Digital - Universitat de Lleida",
        )
      }, 1000)
    })
  }
}

// Utility functions for enhanced accessibility
class AccessibilityUtils {
  // Check if user prefers reduced motion
  static prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }

  // Check if user prefers high contrast
  static prefersHighContrast() {
    return window.matchMedia("(prefers-contrast: high)").matches
  }

  // Get user's color scheme preference
  static getColorSchemePreference() {
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark"
    }
    return "light"
  }

  // Announce route changes for SPA-like behavior
  static announceRouteChange(newRoute) {
    const announcement = document.createElement("div")
    announcement.setAttribute("aria-live", "assertive")
    announcement.className = "sr-only"
    announcement.textContent = `Navegando a ${newRoute}`

    document.body.appendChild(announcement)

    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }

  // Enhanced focus management
  static manageFocus(element) {
    if (!element) return

    element.setAttribute("tabindex", "-1")
    element.focus()

    // Remove tabindex after blur to maintain natural tab order
    element.addEventListener(
      "blur",
      () => {
        element.removeAttribute("tabindex")
      },
      { once: true },
    )
  }
}

// Performance monitoring for accessibility
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      loadTime: 0,
      interactionTime: 0,
      keyboardNavigation: 0,
    }
    this.init()
  }

  init() {
    this.measureLoadTime()
    this.measureInteractionTime()
    this.measureKeyboardUsage()
  }

  measureLoadTime() {
    window.addEventListener("load", () => {
      const loadTime = performance.now()
      this.metrics.loadTime = loadTime

      // Log if load time is too slow (affects cognitive accessibility)
      if (loadTime > 3000) {
        console.warn("Page load time exceeds 3 seconds, may impact cognitive accessibility")
      }
    })
  }

  measureInteractionTime() {
    let interactionStart = 0

    document.addEventListener("click", () => {
      interactionStart = performance.now()
    })

    document.addEventListener("focusin", () => {
      if (interactionStart > 0) {
        const interactionTime = performance.now() - interactionStart
        this.metrics.interactionTime = interactionTime

        // Log if interaction response is too slow
        if (interactionTime > 100) {
          console.warn("Interaction response time exceeds 100ms")
        }
      }
    })
  }

  measureKeyboardUsage() {
    let keyboardInteractions = 0

    document.addEventListener("keydown", (e) => {
      if (e.key === "Tab" || e.key === "Enter" || e.key === " " || e.key === "Escape") {
        keyboardInteractions++
        this.metrics.keyboardNavigation = keyboardInteractions
      }
    })
  }

  getMetrics() {
    return this.metrics
  }
}

// Initialize accessibility features when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  // Initialize main accessibility manager
  new AccessibilityManager()

  // Initialize performance monitoring
  const performanceMonitor = new PerformanceMonitor()

  // Log accessibility features loaded
  console.log("Accessibility features initialized")
  console.log("Keyboard shortcuts: Alt+M (navigation), Alt+C (content), Alt+F (form)")

  // Expose utilities globally for debugging
  window.AccessibilityUtils = AccessibilityUtils
  window.performanceMonitor = performanceMonitor
})

// Service Worker registration for offline accessibility
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("SW registered: ", registration)
      })
      .catch((registrationError) => {
        console.log("SW registration failed: ", registrationError)
      })
  })
}

// Export for module usage
export { AccessibilityManager, AccessibilityUtils, PerformanceMonitor }
