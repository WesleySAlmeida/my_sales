import FakeCustomerRepository from "../domains/repositories/fakes/FakeCustomerRepositories";

import ListCustomersService from "./ListCustomersService";

import { customerMock } from "../domains/factories/customerFactory";

let listCustomers: ListCustomersService;
let fakeCustomerRepository: FakeCustomerRepository;

describe("ListCustomersService", () => {
  beforeEach(() => {
    fakeCustomerRepository = new FakeCustomerRepository();

    listCustomers = new ListCustomersService(
      fakeCustomerRepository
    );
  });

  it("should list all customers", async () => {
    await fakeCustomerRepository.create(customerMock);

    const result = await listCustomers.execute();

    expect(result.data).toHaveLength(1);

    expect(result.total).toBe(1);

    expect(result.current_page).toBe(1);

    expect(result.per_page).toBe(10);

    expect(result.total_pages).toBe(1);

    expect(result.next_page).toBeNull();

    expect(result.prev_page).toBeNull();
  });

  it("should return an empty list when no customers exist", async () => {
    const result = await listCustomers.execute();

    expect(result.data).toHaveLength(0);

    expect(result.total).toBe(0);

    expect(result.total_pages).toBe(0);

    expect(result.next_page).toBeNull();

    expect(result.prev_page).toBeNull();
  });

  it("should paginate customers correctly", async () => {
    for (let i = 1; i <= 15; i++) {
      await fakeCustomerRepository.create({
        name: `Customer ${i}`,
        email: `customer${i}@gmail.com`,
      });
    }

    const result = await listCustomers.execute(2, 10);

    expect(result.data).toHaveLength(5);

    expect(result.total).toBe(15);

    expect(result.current_page).toBe(2);

    expect(result.per_page).toBe(10);

    expect(result.total_pages).toBe(2);

    expect(result.next_page).toBeNull();

    expect(result.prev_page).toBe(1);
  });

  it("should indicate the next page when more customers exist", async () => {
    for (let i = 1; i <= 15; i++) {
      await fakeCustomerRepository.create({
        name: `Customer ${i}`,
        email: `customer${i}@gmail.com`,
      });
    }

    const result = await listCustomers.execute(1, 10);

    expect(result.data).toHaveLength(10);

    expect(result.next_page).toBe(2);

    expect(result.prev_page).toBeNull();
  });
});
