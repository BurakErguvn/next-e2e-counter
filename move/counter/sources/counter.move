module counter::counter{
    use sui::event;

    #[error]
    const ENotNegative: vector<u8> = b"Counter cannot be negative";
    #[error]
    const ENotOwner: vector<u8> = b"Only the owner can reset the counter";

    public struct Counter has key {
        id: UID,
        owner: address,
        count: u64,
    }

    // Event emitted when a new counter is created
    public struct CounterCreated has copy, drop {
        counter_id: ID,
        owner: address,
    }

    // Function used to create Counter struct
    // This function creates a new Counter object and transfers it as a shared object.
    public fun create(ctx: &mut TxContext) {
        let counter = Counter {
            id: object::new(ctx),
            owner: ctx.sender(),
            count: 0,
        };
        
        // Emit event with counter ID
        event::emit(CounterCreated {
            counter_id: object::id(&counter),
            owner: ctx.sender(),
        });
        
        transfer::share_object(counter);
    }

    // Function used to increment the counter of Counter object
    public fun increment(counter: &mut Counter) {
        counter.count = counter.count + 1;
    }

    // Function used to decrement the counter of Counter object
    public fun decrement(counter: &mut Counter) {
        assert!(counter.count > 0, ENotNegative); // Ensure the counter is not negative
        counter.count = counter.count - 1;
    }

    // Function used to reset the counter of Counter object
    public fun reset(counter: &mut Counter, ctx: &mut TxContext) {
        assert!(ctx.sender() == counter.owner, ENotOwner); // Only the owner can reset
        counter.count = 0;
    }

    // Function used to set the desired value to Counter object
    public fun set_value(counter: &mut Counter, value: u64, ctx: &mut TxContext) {
        assert!(ctx.sender() == counter.owner, ENotOwner); // Only the owner can set the value
        counter.count = value;
    }

}


