import "reflect-metadata"; // обязательно для работы декораторов

// Декоратор для ролей
function Role(roleName: string) {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        Reflect.defineMetadata("role", [roleName], target, propertyKey);
    };
}

// Класс контроллера
class DocumentController {
    @Role('admin')
    create() {
        console.log("Document created");
    }

    @Role('user')
    read() {
        console.log("Document read");
    }

    @Role('admin')
    delete() {
        console.log("Document deleted");
    }
}

// Функция для получения ролей метода
function getRequiredRoles(target: any, methodName: string): string[] {
    const roles = Reflect.getMetadata("role", target, methodName);
    return roles || [];
}

// Функция для проверки, может ли пользователь вызвать метод
function canCall(userRoles: string[], controllerInstance: any, methodName: string): boolean {
    const requiredRoles = getRequiredRoles(controllerInstance, methodName);
    return requiredRoles.some(role => userRoles.includes(role));
}

// Тестовые сценарии
const controller = new DocumentController();

const adminUser = ['admin'];
const normalUser = ['user'];
const guestUser: string[] = [];

console.log("Admin trying create:", canCall(adminUser, controller, "create")); // true
console.log("User trying create:", canCall(normalUser, controller, "create")); // false
console.log("Guest trying create:", canCall(guestUser, controller, "create")); // false

console.log("Admin trying read:", canCall(adminUser, controller, "read")); // false
console.log("User trying read:", canCall(normalUser, controller, "read")); // true
console.log("Guest trying read:", canCall(guestUser, controller, "read")); // false

console.log("Admin trying delete:", canCall(adminUser, controller, "delete")); // true
console.log("User trying delete:", canCall(normalUser, controller, "delete")); // false
console.log("Guest trying delete:", canCall(guestUser, controller, "delete")); // false
