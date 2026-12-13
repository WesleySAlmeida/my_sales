import AppError from "@shared/errors/AppError";

import FakeCustomerRepository from "../domains/repositories/fakes/FakeCustomerRepositories";

import ShowCustomerService from "./ShowCustomerService";

import { customerMock } from "../domains/factories/customerFactory";

let showCustomer: ShowCustomerService;
let fakeCustomerRepository: FakeCustomerRepository;

describe("ShowCustomerService", () => {
  beforeEach(() => {
    fakeCustomerRepository = new FakeCustomerRepository();

    showCustomer = new ShowCustomerService(
      fakeCustomerRepository
    );
  });

  it("should show an existing customer", async () => {
    const customer = await fakeCustomerRepository.create(
      customerMock
    );

    const foundCustomer = await showCustomer.execute({
      id: customer.id,
    });

    expect(foundCustomer).toHaveProperty("id");

    expect(foundCustomer.id).toBe(customer.id);

    expect(foundCustomer.email).toBe(customerMock.email);
  });

  it("should not show a non-existing customer", async () => {
    await expect(
      showCustomer.execute({
        id: 999,
      })
    ).rejects.toBeInstanceOf(AppError);
  });
});
